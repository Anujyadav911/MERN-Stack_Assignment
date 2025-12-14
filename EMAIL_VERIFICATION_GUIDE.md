# Email Verification Guide

## How to Get and Use the Verification Link

### Step 1: Register a New Account

1. Go to the registration page: `http://localhost:5173/register`
2. Fill in your details:
   - Name
   - Email
   - Password
   - Profile Image (optional)
3. Click "Register"

### Step 2: Get the Verification Link

After successful registration, you have **TWO ways** to get the verification link:

#### Option A: From the Registration Page (Development Mode)
- After registration, a **green success message** appears
- Scroll down in the message box
- You'll see a section titled **"Development Mode - Verification Link"**
- Click the link or copy it

#### Option B: From Your Email
- Check your email inbox (the email you used for registration)
- Look for an email with subject: **"Verify Your Email Address"**
- The email contains a button "Verify Email Address" - click it
- OR copy the verification link from the email

### Step 3: Verify Your Email

**Method 1: Click the Link**
- Click the verification link (from email or registration page)
- You'll be redirected to the verification page
- You'll see a success message: "Email verified successfully. You can now login."

**Method 2: Copy and Paste**
- Copy the verification link
- Paste it in your browser's address bar
- Press Enter
- You'll see the success message

### Step 4: Login

1. After verification, click "Go to Login" button
2. Or go to: `http://localhost:5173/login`
3. Enter your email and password
4. You should now be able to login successfully!

---

## Verification Link Format

The verification link looks like this:
```
http://localhost:5000/auth/verify-email?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Important:** The link points to the **backend** (`localhost:5000`), which will:
1. Verify your token
2. Mark your email as verified
3. Redirect you to the frontend with a success message

---

## Troubleshooting

### "Invalid or expired token"
- The verification link expires after 24 hours
- Solution: Register again to get a new verification link

### "Token missing"
- The link might be incomplete
- Solution: Make sure you copied the entire link

### Can't find the verification link
- Check the registration success message (scroll down)
- Check your email spam folder
- In development mode, the link is always shown on the registration page

### Email not received
- Check spam/junk folder
- Make sure email service is configured in `.env`
- In development, use the link shown on the registration page

---

## Testing Without Email Service

If you don't have email configured, you can still test:

1. Register a new account
2. The verification link will appear in the registration success message
3. Copy and click that link
4. Your email will be verified!

---

## Example Flow

```
1. Register → Success message appears
2. See verification link in message (or check email)
3. Click verification link
4. Redirected to: /verify-email?success=true&message=...
5. See "Email verified successfully" message
6. Click "Go to Login"
7. Login with your credentials
8. ✅ Successfully logged in!
```

