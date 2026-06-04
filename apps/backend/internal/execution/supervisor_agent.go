package execution

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
)

type GeminiClient struct {
	APIKey string
}

func NewGeminiClient() *GeminiClient {
	return &GeminiClient{
		APIKey: os.Getenv("GEMINI_API_KEY"),
	}
}

func (c *GeminiClient) GenerateContent(prompt string) (string, error) {
	if c.APIKey == "" {
		return "", fmt.Errorf("GEMINI_API_KEY environment variable is not set")
	}

	url := fmt.Sprintf("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=%s", c.APIKey)

	reqPayload := map[string]interface{}{
		"contents": []interface{}{
			map[string]interface{}{
				"parts": []interface{}{
					map[string]interface{}{
						"text": prompt,
					},
				},
			},
		},
	}

	jsonBytes, err := json.Marshal(reqPayload)
	if err != nil {
		return "", err
	}

	resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonBytes))
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	bodyBytes, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("gemini api returned status %d: %s", resp.StatusCode, string(bodyBytes))
	}

	var respPayload struct {
		Candidates []struct {
			Content struct {
				Parts []struct {
					Text string `json:"text"`
				} `json:"parts"`
			} `json:"content"`
		} `json:"candidates"`
	}

	if err := json.Unmarshal(bodyBytes, &respPayload); err != nil {
		return "", err
	}

	if len(respPayload.Candidates) == 0 || len(respPayload.Candidates[0].Content.Parts) == 0 {
		return "", fmt.Errorf("empty response from gemini")
	}

	return respPayload.Candidates[0].Content.Parts[0].Text, nil
}

type AuthVerdict struct {
	Approved bool   `json:"approved"`
	Reason   string `json:"reason"`
}

// AuthorizeScript evaluates if a command or database query conforms to the Read-Only or Read-Write security policy
func (c *GeminiClient) AuthorizeScript(nodeType, configJSON, policyLevel string) (bool, string, error) {
	prompt := fmt.Sprintf(`You are a security supervisor agent for a workflow automation system.
Your job is to enforce access control rules on remote script execution.
Policy Level: %s

Rule for "read-only":
- The command/script/query MUST only perform read operations (e.g. SQL SELECT, ls, cat, read, print, checking versions, system uptime, etc.).
- It MUST NOT delete, mutate, create, insert, update, or alter any database table, row, file, folder, directory, or configuration.

Rule for "read-write":
- The command/script/query is allowed to create, update, or write data.
- However, it MUST NOT contain destructive, malicious, or highly risky commands (e.g. dropping entire databases, rm -rf on system folders, wiping files, or downloading malware).

Node Type: %s
Config JSON: %s

Analyze the node configurations and commands.
Respond in exactly this JSON format:
{
  "approved": true or false,
  "reason": "Explain the decision in plain English"
}
Only output the JSON object, do not wrap it in markdown or triple backticks.`, policyLevel, nodeType, configJSON)

	rawResponse, err := c.GenerateContent(prompt)
	if err != nil {
		return false, "", fmt.Errorf("failed to contact supervisor agent: %w", err)
	}

	cleaned := cleanJSONResponse(rawResponse)
	var verdict AuthVerdict
	if err := json.Unmarshal([]byte(cleaned), &verdict); err != nil {
		return false, "", fmt.Errorf("failed to parse supervisor verdict: %v, raw response: %s", err, rawResponse)
	}

	return verdict.Approved, verdict.Reason, nil
}

// AnalyzeFailureLogs provides a friendly diagnosis and recomendations when a script node execution fails
func (c *GeminiClient) AnalyzeFailureLogs(nodeType, configJSON, logs string) (string, error) {
	prompt := fmt.Sprintf(`You are a script execution debugging assistant.
A step in the workflow failed. Please analyze the node configuration and the execution error log, and provide a friendly explanation of the error and a concrete recommendation on how to fix it.

Node Type: %s
Node Config: %s
Error Log: %s

Respond with a clean markdown response containing:
1. "Diagnostic": Plain-English explanation of why it failed.
2. "Recommendation": Concrete code/command/query fix suggestion.`, nodeType, configJSON, logs)

	return c.GenerateContent(prompt)
}

func cleanJSONResponse(resp string) string {
	resp = strings.TrimSpace(resp)
	if strings.HasPrefix(resp, "```json") {
		resp = strings.TrimPrefix(resp, "```json")
		resp = strings.TrimSuffix(resp, "```")
	} else if strings.HasPrefix(resp, "```") {
		resp = strings.TrimPrefix(resp, "```")
		resp = strings.TrimSuffix(resp, "```")
	}
	return strings.TrimSpace(resp)
}
