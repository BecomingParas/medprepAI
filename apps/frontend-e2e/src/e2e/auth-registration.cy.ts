describe('@sass-project/frontend-e2e registration verification', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/auth/get-session', {
      statusCode: 200,
      body: null,
    });
  });

  it('opens the verification-code form after successful registration', () => {
    const email = 'new.student@example.com';

    cy.intercept('POST', '**/api/auth/sign-up/email', {
      statusCode: 200,
      body: {
        token: null,
        user: {
          id: 'test-user',
          name: 'New Student',
          email,
          emailVerified: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    }).as('signUp');
    cy.intercept('POST', '**/api/auth/email-otp/send-verification-otp', {
      statusCode: 200,
      body: { success: true },
    }).as('sendOtp');

    cy.visit('/auth/signup');
    cy.get('#signup-name').type('New Student');
    cy.get('#signup-email').type(email);
    cy.get('#signup-password').type('SecurePassword123!');
    cy.get('#signup-confirm-password').type('SecurePassword123!');
    cy.contains('button', 'Create account').click();

    cy.wait('@signUp').its('request.body').should('include', {
      name: 'New Student',
      email,
      password: 'SecurePassword123!',
    });
    cy.location('pathname').should('eq', '/auth/verify-email');
    cy.get('#verify-otp').should('be.visible');
    cy.get('#verify-email').should('have.value', email);
    cy.contains('Enter the code sent to').should('be.visible');
    cy.contains('button', 'Didn’t get the code? Resend')
      .should('be.visible')
      .and('be.enabled');
    cy.get('#verify-otp').type('123456');
    cy.contains('button', 'Didn’t get the code? Resend').click();
    cy.wait('@sendOtp').its('request.body').should('deep.include', {
      email,
      type: 'email-verification',
    });
    cy.get('#verify-otp').should('have.value', '');
    cy.contains('button', /^Resend code in \d+s$/).should('be.disabled');
  });

  it('does not open the verification form when registration fails', () => {
    cy.intercept('POST', '**/api/auth/sign-up/email', {
      statusCode: 422,
      body: {
        code: 'INVALID_EMAIL',
        message: 'Invalid email',
      },
    }).as('signUp');

    cy.visit('/auth/signup');
    cy.get('#signup-name').type('New Student');
    cy.get('#signup-email').type('new.student@example.com');
    cy.get('#signup-password').type('SecurePassword123!');
    cy.get('#signup-confirm-password').type('SecurePassword123!');
    cy.contains('button', 'Create account').click();

    cy.wait('@signUp');
    cy.get('[role="alert"]').should(
      'contain.text',
      'We could not create your account',
    );
    cy.get('#verify-otp').should('not.exist');
  });
});
