# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Security Practices

### Dependency Management

- All dependencies are regularly audited using `npm audit`
- Security updates are applied promptly
- No hardcoded credentials in the codebase
- Environment variables are used for sensitive configuration

### Code Security

- TypeScript strict mode enabled for type safety
- ESLint security rules configured
- Input validation on all external data
- Dynamic code execution avoided

### API Security

- Rate limiting on external API calls (Wiktionary, Urban Dictionary)
- API keys stored as environment variables only
- No sensitive data in logs

### Data Protection

- User data encryption at rest (when applicable)
- Secure file permissions on generated data
- No PII stored in git history

## Reporting a Vulnerability

If you discover a security vulnerability, please report it by creating a private security advisory in the repository's Security tab.

## Security Checklist

- [x] No hardcoded secrets or credentials
- [x] npm audit clean
- [x] TypeScript strict mode enabled
- [x] ESLint security rules
- [x] Input validation on all inputs
- [x] Environment variables for sensitive data
- [x] Regular dependency updates
- [x] Security workflow in CI/CD