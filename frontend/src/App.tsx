import React, { useState } from 'react';
import { Upload, FileAudio, Sparkles, Copy, Check, AlertCircle, Mail, Send } from 'lucide-react';

export default function TranscriptSummarizer() {
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [recipientEmails, setRecipientEmails] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('AI Generated Summary');
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setError('');
    setSummary('');
  };

  const handleCopy = async () => {
    if (summary) {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const parseEmailAddresses = (emailString) => {
    return emailString
      .split(/[,;\n]/)
      .map(email => email.trim())
      .filter(email => email.length > 0);
  };

  const validateEmails = (emails) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emails.every(email => emailRegex.test(email));
  };

  const handleSendEmail = async () => {
    if (!recipientEmails || !summary || !senderEmail) {
      setError('Please fill in sender email, recipient emails, and ensure there\'s a summary to send.');
      return;
    }

    const emailList = parseEmailAddresses(recipientEmails);
    
    if (emailList.length === 0) {
      setError('Please enter at least one valid recipient email address.');
      return;
    }

    if (!validateEmails([...emailList, senderEmail])) {
      setError('Please enter valid email addresses.');
      return;
    }

    setEmailSending(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8000/send_email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from_email: senderEmail,
          to_emails: emailList,
          subject: emailSubject,
          content: summary,
        }),
      });

      const data = await response.json();
      
      if (data.error) {
        setError(`Email sending failed: ${data.error}`);
      } else {
        setEmailSent(true);
        setTimeout(() => {
          setEmailSent(false);
          setEmailModalOpen(false);
          setRecipientEmails('');
          setSenderEmail('');
        }, 2000);
      }
    } catch (err) {
      console.error('Email error:', err);
      setError('Failed to send email. Please try again.');
    }

    setEmailSending(false);
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please upload an audio file first.');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('prompt', prompt || 'Please provide a comprehensive summary of this audio content.');

    try {
      const res = await fetch('http://localhost:8000/summarize', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setSummary(data.text || 'No summary returned');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Something went wrong. Please try again.');
    }

    setLoading(false);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getRecipientCount = () => {
    if (!recipientEmails) return 0;
    return parseEmailAddresses(recipientEmails).length;
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f4ff 0%, #ffffff 50%, #f8f0ff 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    },
    main: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '3rem 1.5rem'
    },
    header: {
      textAlign: 'center',
      marginBottom: '3rem'
    },
    headerIcon: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.75rem',
      marginBottom: '1rem'
    },
    iconContainer: {
      padding: '0.75rem',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      borderRadius: '0.75rem',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      margin: 0
    },
    subtitle: {
      color: '#6b7280',
      fontSize: '1.125rem',
      maxWidth: '32rem',
      margin: '0 auto',
      lineHeight: '1.6'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
      gap: '2rem',
      maxWidth: '80rem',
      margin: '0 auto'
    },
    card: {
      background: '#ffffff',
      borderRadius: '1rem',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #f3f4f6',
      padding: '1.5rem',
      transition: 'all 0.3s ease'
    },
    sectionTitle: {
      fontSize: '1.125rem',
      fontWeight: '600',
      color: '#1f2937',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginBottom: '1rem'
    },
    uploadArea: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      height: '8rem',
      border: '2px dashed #a5b4fc',
      borderRadius: '0.75rem',
      cursor: 'pointer',
      background: '#f0f4ff',
      transition: 'all 0.3s ease'
    },
    uploadText: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#6366f1',
      marginBottom: '0.25rem'
    },
    uploadSubtext: {
      fontSize: '0.75rem',
      color: '#6b7280'
    },
    hiddenInput: {
      display: 'none'
    },
    fileInfo: {
      marginTop: '1rem',
      padding: '1rem',
      background: '#f0fdf4',
      borderRadius: '0.5rem',
      border: '1px solid #bbf7d0',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem'
    },
    fileName: {
      fontWeight: '500',
      color: '#166534',
      margin: 0
    },
    fileSize: {
      fontSize: '0.875rem',
      color: '#16a34a',
      margin: 0
    },
    textarea: {
      width: '100%',
      border: '1px solid #d1d5db',
      padding: '1rem',
      borderRadius: '0.75rem',
      fontSize: '0.875rem',
      lineHeight: '1.5',
      resize: 'vertical',
      transition: 'all 0.3s ease',
      fontFamily: 'inherit',
      boxSizing: 'border-box'
    },
    helperText: {
      fontSize: '0.875rem',
      color: '#6b7280',
      marginTop: '0.5rem'
    },
    button: {
      width: '100%',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      color: 'white',
      padding: '1rem 2rem',
      borderRadius: '0.75rem',
      fontWeight: '600',
      fontSize: '1.125rem',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      transform: 'scale(1)'
    },
    buttonDisabled: {
      opacity: '0.5',
      cursor: 'not-allowed'
    },
    outputHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '1rem',
      flexWrap: 'wrap',
      gap: '0.5rem'
    },
    actionButtons: {
      display: 'flex',
      gap: '0.5rem',
      alignItems: 'center'
    },
    copyButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.375rem 0.75rem',
      fontSize: '0.875rem',
      background: '#f3f4f6',
      border: 'none',
      borderRadius: '0.5rem',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    emailButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.375rem 0.75rem',
      fontSize: '0.875rem',
      background: '#dbeafe',
      color: '#1d4ed8',
      border: 'none',
      borderRadius: '0.5rem',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    },
    modalContent: {
      background: 'white',
      borderRadius: '1rem',
      padding: '2rem',
      maxWidth: '500px',
      width: '100%',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
    },
    modalHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      marginBottom: '1.5rem'
    },
    modalTitle: {
      fontSize: '1.25rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0
    },
    input: {
      width: '100%',
      border: '1px solid #d1d5db',
      padding: '0.75rem',
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      marginBottom: '1rem',
      transition: 'all 0.3s ease',
      fontFamily: 'inherit',
      boxSizing: 'border-box'
    },
    multilineInput: {
      width: '100%',
      border: '1px solid #d1d5db',
      padding: '0.75rem',
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      marginBottom: '1rem',
      transition: 'all 0.3s ease',
      fontFamily: 'inherit',
      boxSizing: 'border-box',
      resize: 'vertical',
      minHeight: '80px'
    },
    helperTextSmall: {
      fontSize: '0.75rem',
      color: '#6b7280',
      marginTop: '-0.75rem',
      marginBottom: '1rem',
      lineHeight: '1.4'
    },
    emailCount: {
      fontSize: '0.75rem',
      color: '#059669',
      fontWeight: '500',
      marginTop: '-0.75rem',
      marginBottom: '1rem'
    },
    modalButtons: {
      display: 'flex',
      gap: '0.75rem',
      justifyContent: 'flex-end'
    },
    modalButton: {
      padding: '0.5rem 1rem',
      borderRadius: '0.5rem',
      border: 'none',
      cursor: 'pointer',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    cancelButton: {
      background: '#f3f4f6',
      color: '#374151'
    },
    sendButton: {
      background: '#6366f1',
      color: 'white'
    },
    sendButtonDisabled: {
      opacity: '0.5',
      cursor: 'not-allowed'
    },
    editableTextarea: {
      width: '100%',
      border: '1px solid #d1d5db',
      padding: '1rem',
      borderRadius: '0.75rem',
      fontSize: '0.875rem',
      lineHeight: '1.5',
      resize: 'vertical',
      transition: 'all 0.3s ease',
      fontFamily: 'inherit',
      minHeight: '300px',
      boxSizing: 'border-box'
    },
    errorBox: {
      marginBottom: '1rem',
      padding: '1rem',
      background: '#fef2f2',
      border: '1px solid #fecaca',
      borderRadius: '0.5rem'
    },
    errorHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      color: '#991b1b',
      fontWeight: '500',
      marginBottom: '0.25rem'
    },
    errorText: {
      color: '#dc2626'
    },
    outputContainer: {
      position: 'relative'
    },
    loadingOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(255, 255, 255, 0.9)',
      borderRadius: '0.75rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column'
    },
    spinner: {
      width: '2rem',
      height: '2rem',
      border: '3px solid #e5e7eb',
      borderTop: '3px solid #6366f1',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginBottom: '0.75rem'
    },
    successBox: {
      marginTop: '1rem',
      padding: '0.75rem',
      background: '#eff6ff',
      borderRadius: '0.5rem'
    },
    successText: {
      fontSize: '0.875rem',
      color: '#2563eb'
    },
    footer: {
      textAlign: 'center',
      marginTop: '3rem',
      color: '#6b7280'
    },
    loadingButton: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.75rem'
    },
    buttonSpinner: {
      width: '1.25rem',
      height: '1.25rem',
      border: '2px solid rgba(255, 255, 255, 0.3)',
      borderTop: '2px solid white',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    labelStyle: {
      display: 'block',
      marginBottom: '0.5rem',
      fontWeight: '500',
      color: '#374151'
    }
  };

  // Add CSS keyframes for spinner animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.main}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerIcon}>
            <div style={styles.iconContainer}>
              <FileAudio size={32} color="white" />
            </div>
            <h1 style={styles.title}>
              AI Transcript Summarizer
            </h1>
          </div>
          <p style={styles.subtitle}>
            Upload your audio files and get intelligent summaries powered by AI. 
            Perfect for meetings, lectures, and interviews.
          </p>
        </div>

        <div style={styles.grid}>
          {/* Left Panel - Input */}
          <div>
            {/* File Upload */}
            <div style={styles.card}>
              <label style={styles.sectionTitle}>
                <Upload size={20} />
                Upload Audio File
              </label>
              
              <div>
                <input
                  type="file"
                  accept=".wav,.mp3,.m4a"
                  onChange={handleFileChange}
                  style={styles.hiddenInput}
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  style={styles.uploadArea}
                >
                  <Upload size={32} color="#6366f1" />
                  <span style={styles.uploadText}>
                    Click to upload or drag and drop
                  </span>
                  <span style={styles.uploadSubtext}>
                    WAV, MP3, M4A files supported
                  </span>
                </label>
              </div>

              {file && (
                <div style={styles.fileInfo}>
                  <FileAudio size={20} color="#16a34a" />
                  <div>
                    <p style={styles.fileName}>{file.name}</p>
                    <p style={styles.fileSize}>{formatFileSize(file.size)}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Prompt Input */}
            <div style={{...styles.card, marginTop: '1.5rem'}}>
              <label style={styles.sectionTitle}>
                <Sparkles size={20} />
                Custom Instructions
              </label>
              <textarea
                style={styles.textarea}
                rows={4}
                placeholder="e.g., Create bullet points focusing on key decisions and action items..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <p style={styles.helperText}>
                Leave empty for a general summary
              </p>
            </div>

            {/* Generate Button */}
            <div style={{marginTop: '1.5rem'}}>
              <button
                onClick={handleSubmit}
                disabled={loading || !file}
                style={{
                  ...styles.button,
                  ...(loading || !file ? styles.buttonDisabled : {})
                }}
              >
                {loading ? (
                  <div style={styles.loadingButton}>
                    <div style={styles.buttonSpinner}></div>
                    Processing Audio...
                  </div>
                ) : (
                  <div style={styles.loadingButton}>
                    <Sparkles size={20} />
                    Generate Summary
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Right Panel - Output */}
          <div>
            <div style={styles.card}>
              <div style={styles.outputHeader}>
                <span style={styles.sectionTitle}>
                  AI Generated Summary
                </span>
                <div style={styles.actionButtons}>
                  {summary && (
                    <>
                      <button
                        onClick={handleCopy}
                        style={styles.copyButton}
                      >
                        {copied ? (
                          <>
                            <Check size={16} color="#16a34a" />
                            <span style={{color: '#16a34a'}}>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={16} />
                            Copy
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => setEmailModalOpen(true)}
                        style={styles.emailButton}
                      >
                        <Mail size={16} />
                        Email
                      </button>
                    </>
                  )}
                </div>
              </div>

              {error && (
                <div style={styles.errorBox}>
                  <div style={styles.errorHeader}>
                    <AlertCircle size={20} />
                    <span>Error</span>
                  </div>
                  <p style={styles.errorText}>{error}</p>
                </div>
              )}

              <div style={styles.outputContainer}>
                <textarea
                  style={styles.editableTextarea}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder={loading ? 'Processing your audio file...' : 'Your AI-generated summary will appear here. You can edit it after generation...'}
                />
                
                {loading && (
                  <div style={styles.loadingOverlay}>
                    <div style={styles.spinner}></div>
                    <p style={{color: '#6b7280'}}>Analyzing audio content...</p>
                  </div>
                )}
              </div>

              {summary && !loading && (
                <div style={styles.successBox}>
                  <p style={styles.successText}>
                    ✨ Summary generated successfully! You can edit and use this content.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <p>Powered by AI • Secure & Private Processing</p>
        </div>

        {/* Email Modal */}
        {emailModalOpen && (
          <div 
            style={styles.modal} 
            onClick={() => setEmailModalOpen(false)}
          >
            <div 
              style={styles.modalContent} 
              onClick={(e) => e.stopPropagation()}
            >
              <div style={styles.modalHeader}>
                <Mail size={24} color="#6366f1" />
                <h3 style={styles.modalTitle}>Send Summary via Email</h3>
              </div>
              
              <div>
                <label style={styles.labelStyle}>
                  Your Email Address (Sender)
                </label>
                <input
                  type="email"
                  style={styles.input}
                  placeholder="Enter your email address"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                />
              </div>

              <div>
                <label style={styles.labelStyle}>
                  Recipient Email Addresses
                </label>
                <textarea
                  style={styles.multilineInput}
                  placeholder="Enter email addresses separated by commas, semicolons, or new lines&#10;e.g., john@example.com, jane@example.com&#10;     bob@company.com"
                  value={recipientEmails}
                  onChange={(e) => setRecipientEmails(e.target.value)}
                  rows={3}
                />
                <p style={styles.helperTextSmall}>
                  💡 You can enter multiple emails separated by commas (,), semicolons (;), or new lines
                </p>
                {recipientEmails && (
                  <p style={styles.emailCount}>
                    📧 {getRecipientCount()} recipient(s) detected
                  </p>
                )}
              </div>

              <div>
                <label style={styles.labelStyle}>
                  Subject Line
                </label>
                <input
                  type="text"
                  style={styles.input}
                  placeholder="Email subject"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                />
              </div>

              {emailSent && (
                <div style={{...styles.successBox, marginBottom: '1rem'}}>
                  <p style={styles.successText}>
                    ✅ Email sent successfully to {getRecipientCount()} recipient(s)!
                  </p>
                </div>
              )}

              <div style={styles.modalButtons}>
                <button
                  onClick={() => setEmailModalOpen(false)}
                  style={{...styles.modalButton, ...styles.cancelButton}}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendEmail}
                  disabled={emailSending || !recipientEmails || !senderEmail}
                  style={{
                    ...styles.modalButton, 
                    ...styles.sendButton,
                    ...(emailSending || !recipientEmails || !senderEmail ? styles.sendButtonDisabled : {})
                  }}
                >
                  {emailSending ? (
                    <>
                      <div style={{...styles.buttonSpinner, width: '1rem', height: '1rem'}}></div>
                      Sending to {getRecipientCount()} recipient(s)...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send to {getRecipientCount()} recipient(s)
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}