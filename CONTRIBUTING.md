# Contributing to WhatsApp Business API Guide

Thank you for your interest in contributing! This document provides guidelines for contributing to this repository.

## How to Contribute

### Reporting Bugs

If you find a bug:

1. **Check existing issues** - Someone may have already reported it
2. **Create detailed issue** with:
   - Clear title
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Node/Python version, BSP used)
   - Code snippets if relevant
   - Error messages/logs

### Suggesting Enhancements

Have an idea? Great! Please:

1. **Check discussions** - May already be planned
2. **Open issue** with:
   - Clear description
   - Use cases
   - Proposed implementation (if you have one)
   - Examples from other projects

### Contributing Code

#### Before You Start

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Check existing PRs** - Avoid duplicate work

#### Development Guidelines

**Code Style:**

JavaScript/Node.js:
- Use ES6+ features
- 2-space indentation
- Semicolons required
- Clear variable names
- JSDoc comments for functions

Python:
- Follow PEP 8
- 4-space indentation
- Type hints where helpful
- Docstrings for functions

**Best Practices:**
- Write clear, readable code
- Add comments for complex logic
- Include error handling
- Validate inputs
- Log important events
- Keep functions focused (single responsibility)

#### Code Examples

**Good:**
```javascript
/**
 * Send welcome message with menu to customer
 * @param {string} customerNumber - Customer's WhatsApp number
 * @returns {Promise<Object>} API response
 */
async function sendWelcomeMessage(customerNumber) {
    try {
        const message = buildWelcomeMessage(customerNumber);
        return await sendMessage(message);
    } catch (error) {
        logger.error('Failed to send welcome message:', error);
        throw error;
    }
}
```

**Avoid:**
```javascript
// Send msg
function send(num) {
    sendMessage({ to: num, type: 'text', text: { body: 'hi' }});
}
```

#### Testing

- Test your changes thoroughly
- Include test cases if adding new features
- Ensure existing functionality still works
- Test on different environments if possible

#### Documentation

- Update README if adding features
- Add/update code comments
- Include examples for new functionality
- Update relevant `/docs/` files

#### Commit Messages

Write clear commit messages:

**Format:**
```
<type>: <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, etc.)
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

**Examples:**

Good:
```
feat: Add support for WhatsApp lists

- Implement list message type
- Add example in basic-bot
- Update documentation

Closes #123
```

Bad:
```
update stuff
```

#### Pull Request Process

1. **Update your fork**:
   ```bash
   git checkout main
   git pull upstream main
   git checkout your-feature-branch
   git rebase main
   ```

2. **Push changes**:
   ```bash
   git push origin your-feature-branch
   ```

3. **Create PR** with:
   - Clear title
   - Description of changes
   - Related issue numbers
   - Screenshots (if UI changes)
   - Testing done

4. **Address review feedback**
   - Make requested changes
   - Push updates
   - Respond to comments

5. **Merge requirements**:
   - All tests pass
   - Code review approved
   - Documentation updated
   - No conflicts with main

### Adding Examples

To add a new code example:

1. **Create directory**: `/examples/language/example-name/`
2. **Include files**:
   - Main code file
   - README.md
   - .env.example
   - package.json or requirements.txt
3. **README must have**:
   - Clear description
   - Prerequisites
   - Setup instructions
   - Usage examples
   - Troubleshooting
4. **Update main README** with link to new example

### Adding Documentation

To improve documentation:

1. **Check `/docs/` structure**
2. **Create/update .md file**
3. **Use clear headings**
4. **Include code examples**
5. **Add to main README** if new doc

### Adding Templates

To add message templates:

1. **Add to `/templates/message-templates.md`**
2. **Include**:
   - Clear title
   - Template text
   - Variable explanations
   - Use case
   - Category
3. **Follow existing format**

### Adding Integrations

To add integration example:

1. **Create directory**: `/integrations/platform-name/`
2. **Include**:
   - Working code
   - README with setup
   - .env.example
   - Screenshots/diagrams
3. **Test thoroughly**
4. **Document prerequisites**

## Community Guidelines

### Be Respectful

- Be kind and courteous
- Assume good intentions
- Accept constructive criticism
- Focus on what's best for the community

### Be Professional

- Keep discussions on-topic
- No spam or promotional content
- No offensive language
- Respect privacy

### Be Collaborative

- Help newcomers
- Share knowledge
- Give credit
- Build on others' work

## Code of Conduct

### Our Pledge

We pledge to make participation in this project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity, level of experience, nationality, personal appearance, race, religion, or sexual identity.

### Our Standards

**Positive behavior:**
- Using welcoming language
- Being respectful
- Accepting criticism gracefully
- Focusing on what's best for community
- Showing empathy

**Unacceptable behavior:**
- Harassment or discrimination
- Trolling or insulting comments
- Publishing private information
- Unprofessional conduct

### Enforcement

Violations can be reported to: support@yourdomain.com

All reports will be reviewed and investigated.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

- Open an issue for questions
- Start a discussion
- Email: support@yourdomain.com

## Recognition

Contributors will be:
- Listed in contributors section
- Acknowledged in release notes
- Credited for significant contributions

Thank you for contributing! 🎉
