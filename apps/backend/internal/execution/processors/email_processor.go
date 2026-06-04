package processors

import (
	"crypto/tls"
	"encoding/json"
	"fmt"
	"net/smtp"
	"strings"
)

// EmailProcessor handles the logic for the Send Email node.
type EmailProcessor struct{}

// FormField matches the interface from the frontend for custom forms.
type FormField struct {
	FieldLabel      string `json:"fieldLabel"`
	FieldType       string `json:"fieldType"`
	Placeholder     string `json:"placeholder,omitempty"`
	RequiredField   bool   `json:"requiredField,omitempty"`
	FormatDate      string `json:"formatDate,omitempty"`
	FieldOptions    *struct {
		Values []struct {
			Option string `json:"option"`
		} `json:"values"`
	} `json:"fieldOptions,omitempty"`
	MultipleChoice  bool   `json:"multipleChoice,omitempty"`
	MultipleFiles   bool   `json:"multipleFiles,omitempty"`
	AcceptFileTypes string `json:"acceptFileTypes,omitempty"`
	HTMLContent     string `json:"htmlContent,omitempty"`
	ElementName     string `json:"elementName,omitempty"`
	FieldValue      string `json:"fieldValue,omitempty"`
}

// EmailConfig matches the extensive configuration from the EmailNode on the frontend.
type EmailConfig struct {
	// Core Parameters
	Credential string `json:"credential"`
	Operation  string `json:"operation"` // 'send' or 'sendAndWaitForResponse'
	FromEmail  string `json:"fromEmail"`
	ToEmail    string `json:"toEmail"`
	Subject    string `json:"subject"`
	EmailFormat string `json:"emailFormat,omitempty"` // 'text', 'html', 'both'

	// Node Options
	AppendAttribution bool   `json:"appendAttribution"`
	Attachments       string `json:"attachments,omitempty"`
	CCEmail           string `json:"ccEmail,omitempty"`
	BCCEmail          string `json:"bccEmail,omitempty"`
	IgnoreSSLIssues   bool   `json:"ignoreSslIssues"`
	ReplyTo           string `json:"replyTo,omitempty"`

	// 'sendAndWaitForResponse' specific
	ResponseType string `json:"responseType,omitempty"` // 'approval', 'freeText', 'customForm'

	// Approval specific
	TypeOfApproval     string `json:"typeOfApproval,omitempty"`
	ApproveButtonLabel string `json:"approveButtonLabel,omitempty"`
	DeclineButtonLabel string `json:"declineButtonLabel,omitempty"`
	ApproveButtonStyle string `json:"approveButtonStyle,omitempty"`
	DeclineButtonStyle string `json:"declineButtonStyle,omitempty"`

	// Free Text / Custom Form common
	MessageButtonLabel      string `json:"messageButtonLabel,omitempty"`
	ResponseFormTitle       string `json:"responseFormTitle,omitempty"`
	ResponseFormDescription string `json:"responseFormDescription,omitempty"`
	ResponseFormButtonLabel string `json:"responseFormButtonLabel,omitempty"`

	// Custom Form specific
	CustomFormElements []FormField `json:"customFormElements,omitempty"`

	// Wait Time specific
	LimitWaitTime    bool   `json:"limitWaitTime"`
	WaitTimeValue    int    `json:"waitTimeValue,omitempty"`
	WaitTimeUnit     string `json:"waitTimeUnit,omitempty"`
	SpecificWaitTime string `json:"specificWaitTime,omitempty"`
}


// Process sends an email based on the provided configuration.
// The `input` parameter can be used to inject dynamic data into the email body or subject.
func (p *EmailProcessor) Process(configJSON string, input interface{}) (interface{}, error) {
	var config EmailConfig
	if err := json.Unmarshal([]byte(configJSON), &config); err != nil {
		return nil, fmt.Errorf("failed to unmarshal email config: %w", err)
	}

	// TODO: Implement credential fetching logic.
	// For now, we'll use placeholder SMTP details.
	// In a real app, you would look up the credential from the database.
	smtpHost := "smtp.gmail.com"
	smtpPort := 465
	smtpUser := "shahdeep855@gmail.com"
	smtpPassword := "pxql xbmg knme kvzd"
	
	fmt.Printf("Processing email operation: %s\n", config.Operation)

	switch config.Operation {
	case "send":
		return p.sendEmail(config, smtpHost, smtpPort, smtpUser, smtpPassword, input)
	case "sendAndWaitForResponse":
		// TODO: Implement the logic for 'sendAndWaitForResponse'.
		// This would involve:
		// 1. Sending an email with a uniquely generated link for the response.
		// 2. This link would point to a public-facing API endpoint on your backend.
		// 3. The workflow would then pause execution (e.g., using a temporary state in Redis or another DB).
		// 4. When the user clicks the link and submits the form, the API endpoint receives the data.
		// 5. The API then resumes the workflow with the submitted data.
		fmt.Println("Executing 'sendAndWaitForResponse' logic (placeholder)...")
		return map[string]string{"status": "wait_not_implemented"}, nil
	default:
		return nil, fmt.Errorf("unknown email operation: %s", config.Operation)
	}
}

func (p *EmailProcessor) sendEmail(config EmailConfig, host string, port int, user, pass string, input interface{}) (interface{}, error) {
	// TODO: Implement template parsing for the email body and subject.
	// This would allow you to use data from the `input` interface,
	// for example: "Hello {{.name}}!"
	
	// For now, we'll just use the raw subject and a placeholder body.
	subject := config.Subject
	body := "This is a test email from Naturalflow."
	if config.AppendAttribution {
		body += "\n\n---\nSent via Naturalflow"
	}

	// Prepare list of recipients
	var to []string
	if config.ToEmail != "" {
		to = append(to, strings.Split(config.ToEmail, ",")...)
	}
	if config.CCEmail != "" {
		to = append(to, strings.Split(config.CCEmail, ",")...)
	}
	if config.BCCEmail != "" {
		to = append(to, strings.Split(config.BCCEmail, ",")...)
	}
	
	if len(to) == 0 {
		return nil, fmt.Errorf("no recipients specified")
	}

	// Build the email message
	msg := "From: " + config.FromEmail + "\r\n" +
		"To: " + config.ToEmail + "\r\n"
	if config.CCEmail != "" {
		msg += "Cc: " + config.CCEmail + "\r\n"
	}
	msg += "Subject: " + subject + "\r\n" +
		"\r\n" + body + "\r\n"

	// SMTP authentication
	auth := smtp.PlainAuth("", user, pass, host)
	addr := fmt.Sprintf("%s:%d", host, port)

	// Send the email
	err := smtp.SendMail(addr, auth, config.FromEmail, to, []byte(msg))
	if err != nil {
		// Attempt with TLS if standard SendMail fails and IgnoreSSLIssues is true
		if config.IgnoreSSLIssues {
			fmt.Println("Standard SMTP failed, trying with TLS...")
			tlsconfig := &tls.Config{
				InsecureSkipVerify: true,
				ServerName:         host,
			}
			conn, err_tls := tls.Dial("tcp", addr, tlsconfig)
			if err_tls != nil {
				return nil, fmt.Errorf("failed to connect with TLS: %w", err_tls)
			}
			client, err_client := smtp.NewClient(conn, host)
			if err_client != nil {
				return nil, fmt.Errorf("failed to create SMTP client with TLS: %w", err_client)
			}
			if err_auth := client.Auth(auth); err_auth != nil {
				return nil, fmt.Errorf("SMTP auth failed with TLS: %w", err_auth)
			}
			// ... continue with mail sending using the client ...
			return nil, fmt.Errorf("TLS sending part not fully implemented, but connection was successful")
		}
		return nil, fmt.Errorf("failed to send email: %w", err)
	}

	fmt.Printf("Successfully sent email to: %s\n", config.ToEmail)
	return map[string]interface{}{"status": "sent", "to": config.ToEmail}, nil
}
