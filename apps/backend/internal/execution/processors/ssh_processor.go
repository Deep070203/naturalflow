package processors

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"time"

	"golang.org/x/crypto/ssh"
)

type SSHProcessor struct{}

type SSHConfig struct {
	// Connection Settings
	Host       string `json:"host"`
	Port       string `json:"port"` // defaults to 22 if empty
	Username   string `json:"username"`
	Password   string `json:"password,omitempty"`
	PrivateKey string `json:"privateKey,omitempty"`
	Credential string `json:"credential,omitempty"`

	// Operation Config
	Operation        string `json:"operation"` // 'executeCommand', 'downloadFile', 'uploadFile'
	Command          string `json:"command,omitempty"`
	WorkingDirectory string `json:"workingDirectory,omitempty"`

	// Download Config
	DownloadPath     string `json:"downloadPath,omitempty"`
	FileProperty     string `json:"fileProperty,omitempty"`
	DownloadFileName string `json:"downloadFileName,omitempty"`

	// Upload Config
	InputBinaryField string `json:"inputBinaryField,omitempty"`
	TargetDirectory  string `json:"targetDirectory,omitempty"`
	UploadFileName   string `json:"uploadFileName,omitempty"`
}

func (p *SSHProcessor) Process(configJSON string, input interface{}) (interface{}, error) {
	var config SSHConfig
	if err := json.Unmarshal([]byte(configJSON), &config); err != nil {
		return nil, fmt.Errorf("failed to unmarshal ssh config: %w", err)
	}

	// Resolve connection configurations (use credentials defaults if not explicitly set)
	host := config.Host
	if host == "" {
		host = "localhost" // fallback default
	}
	port := config.Port
	if port == "" {
		port = "22"
	}
	username := config.Username
	if username == "" {
		username = "secureuser" // fallback default
	}

	// Create authentication configurations
	var auths []ssh.AuthMethod
	if config.PrivateKey != "" {
		signer, err := ssh.ParsePrivateKey([]byte(config.PrivateKey))
		if err != nil {
			return nil, fmt.Errorf("failed to parse private key: %w", err)
		}
		auths = append(auths, ssh.PublicKeys(signer))
	} else if config.Password != "" {
		auths = append(auths, ssh.Password(config.Password))
	} else {
		// Mock/default company credentials fallback
		auths = append(auths, ssh.Password("securepassword"))
	}

	clientConfig := &ssh.ClientConfig{
		User:            username,
		Auth:            auths,
		HostKeyCallback: ssh.InsecureIgnoreHostKey(), // Configured for simplicity in private intranet servers
		Timeout:         10 * time.Second,
	}

	addr := net.JoinHostPort(host, port)
	client, err := ssh.Dial("tcp", addr, clientConfig)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to ssh server at %s: %w", addr, err)
	}
	defer client.Close()

	fmt.Printf("SSH connected to %s. Running operation: %s\n", addr, config.Operation)

	switch config.Operation {
	case "executeCommand":
		session, err := client.NewSession()
		if err != nil {
			return nil, fmt.Errorf("failed to create ssh session: %w", err)
		}
		defer session.Close()

		cmd := config.Command
		if config.WorkingDirectory != "" {
			cmd = fmt.Sprintf("cd %s && %s", config.WorkingDirectory, cmd)
		}

		var stdoutBuf, stderrBuf bytes.Buffer
		session.Stdout = &stdoutBuf
		session.Stderr = &stderrBuf

		err = session.Run(cmd)
		output := stdoutBuf.String()
		stderrOut := stderrBuf.String()

		if err != nil {
			return nil, fmt.Errorf("command execution failed: %v, stderr: %s, stdout: %s", err, stderrOut, output)
		}

		return map[string]string{
			"stdout": output,
			"stderr": stderrOut,
		}, nil

	case "downloadFile":
		session, err := client.NewSession()
		if err != nil {
			return nil, fmt.Errorf("failed to create ssh session: %w", err)
		}
		defer session.Close()

		// Stream content of the remote file using cat
		cmd := fmt.Sprintf("cat %s", config.DownloadPath)
		var stdoutBuf, stderrBuf bytes.Buffer
		session.Stdout = &stdoutBuf
		session.Stderr = &stderrBuf

		err = session.Run(cmd)
		if err != nil {
			return nil, fmt.Errorf("download file failed: %v, stderr: %s", err, stderrBuf.String())
		}

		propName := config.FileProperty
		if propName == "" {
			propName = "data"
		}

		fileName := config.DownloadFileName
		if fileName == "" {
			fileName = "downloaded_file"
		}

		return map[string]interface{}{
			"filename": fileName,
			propName:   stdoutBuf.String(),
		}, nil

	case "uploadFile":
		session, err := client.NewSession()
		if err != nil {
			return nil, fmt.Errorf("failed to create ssh session: %w", err)
		}
		defer session.Close()

		// Gather file content from input
		fileContent := ""
		if input != nil {
			// Try to read input as map/object or raw string
			if m, ok := input.(map[string]interface{}); ok {
				binaryField := config.InputBinaryField
				if binaryField == "" {
					binaryField = "data"
				}
				if val, exists := m[binaryField]; exists {
					fileContent = fmt.Sprintf("%v", val)
				} else {
					// Fallback to serialization of the input
					bytesVal, _ := json.Marshal(m)
					fileContent = string(bytesVal)
				}
			} else {
				fileContent = fmt.Sprintf("%v", input)
			}
		}

		fileName := config.UploadFileName
		if fileName == "" {
			fileName = "uploaded_file"
		}

		// Ensure directory exists and write stream to remote file
		remotePath := fmt.Sprintf("%s/%s", config.TargetDirectory, fileName)
		cmd := fmt.Sprintf("mkdir -p %s && cat > %s", config.TargetDirectory, remotePath)

		stdinPipe, err := session.StdinPipe()
		if err != nil {
			return nil, fmt.Errorf("failed to open stdin pipe: %w", err)
		}

		var stderrBuf bytes.Buffer
		session.Stderr = &stderrBuf

		err = session.Start(cmd)
		if err != nil {
			return nil, fmt.Errorf("failed to start upload script: %w", err)
		}

		// Write payload to stdin
		_, err = io.WriteString(stdinPipe, fileContent)
		stdinPipe.Close()

		if err != nil {
			return nil, fmt.Errorf("failed to write content: %w", err)
		}

		err = session.Wait()
		if err != nil {
			return nil, fmt.Errorf("upload waiting failed: %v, stderr: %s", err, stderrBuf.String())
		}

		return map[string]string{
			"status": "success",
			"path":   remotePath,
		}, nil

	default:
		return nil, fmt.Errorf("unknown ssh operation: %s", config.Operation)
	}
}
