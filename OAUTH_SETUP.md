# OAuth Configuration Guide

## Issues Fixed

### 1. ✅ Account Creation Bug
**Problem**: The `RegisterSerializer.create()` method was passing the `role` field to `User.objects.create_user()`, which doesn't recognize custom fields. This prevented account creation.

**Solution**: Updated serializer to handle the `role` field separately:
```python
def create(self, validated_data):
    role = validated_data.pop('role', 'member')
    user = User.objects.create_user(**validated_data)
    user.role = role
    user.save()
    return user
```

### 2. ✅ OAuth Implementation (Google, GitHub, LinkedIn)
**Problem**: No social authentication options were available.

**Solution**: Integrated `django-allauth` and `dj-rest-auth` packages with OAuth providers.

---

## Setup Instructions

### Backend Configuration

#### Step 1: Set Up OAuth Applications

**Google OAuth:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Set Authorized redirect URIs:
   ```
   http://localhost:8000/accounts/google/login/callback/
   http://localhost:8000/accounts/google/callback/
   ```
6. Copy your **Client ID** and **Client Secret**

**GitHub OAuth:**
1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create a new OAuth App
3. Set Authorization callback URL:
   ```
   http://localhost:8000/accounts/github/login/callback/
   ```
4. Copy your **Client ID** and **Client Secret**

**LinkedIn OAuth:**
1. Go to [LinkedIn Developer Console](https://www.linkedin.com/developers/apps)
2. Create a new app
3. Add Redirect URL:
   ```
   http://localhost:8000/accounts/linkedin_oauth2/login/callback/
   ```
4. Copy your **Client ID** and **Client Secret**

#### Step 2: Register OAuth Apps in Django Admin

1. Start the backend server:
   ```bash
   python manage.py runserver
   ```

2. Go to `http://localhost:8000/admin/` and login with superuser credentials

3. Navigate to **Sites** and update the domain:
   - Domain: `localhost:8000`
   - Display name: `Task Manager`

4. Go to **Social applications** and add three apps:

   **Google:**
   - Provider: Google
   - Name: Google OAuth
   - Client ID: (paste from Google Cloud)
   - Secret key: (paste from Google Cloud)
   - Sites: Select your site

   **GitHub:**
   - Provider: Github
   - Name: GitHub OAuth
   - Client ID: (paste from GitHub)
   - Secret key: (paste from GitHub)
   - Sites: Select your site

   **LinkedIn:**
   - Provider: LinkedIn OAuth2
   - Name: LinkedIn OAuth
   - Client ID: (paste from LinkedIn)
   - Secret key: (paste from LinkedIn)
   - Sites: Select your site

### Frontend Configuration

No additional frontend configuration needed. The OAuth buttons are already integrated in:
- `/frontend/src/pages/Register.jsx` - Sign up with OAuth
- `/frontend/src/pages/Login.jsx` - Sign in with OAuth

---

## API Endpoints

### Authentication Endpoints
- `POST /api/token/` - Get JWT tokens (email/password)
- `POST /api/token/refresh/` - Refresh access token
- `POST /api/auth/registration/` - Register with email/password
- `GET /accounts/google/login/` - Google OAuth login
- `GET /accounts/github/login/` - GitHub OAuth login
- `GET /accounts/linkedin_oauth2/login/` - LinkedIn OAuth login

### User Endpoints
- `GET /api/accounts/me/` - Get current user info
- `POST /api/auth/logout/` - Logout

---

## Testing the Setup

1. **Test Email Registration:**
   ```bash
   curl -X POST http://localhost:8000/api/auth/registration/ \
     -H "Content-Type: application/json" \
     -d '{
       "username": "testuser",
       "email": "test@example.com",
       "password1": "SecurePass123",
       "password2": "SecurePass123",
       "role": "member"
     }'
   ```

2. **Test Login:**
   Visit `http://localhost:5173/login` and:
   - Try email/password login
   - Click "Sign in with Google/GitHub/LinkedIn"

3. **Test Registration:**
   Visit `http://localhost:5173/register` and:
   - Try email/password signup
   - Click "Sign up with Google/GitHub/LinkedIn"

---

## Production Deployment

For production, update:
1. `SITE_ID` in settings.py (use actual domain)
2. `ALLOWED_HOSTS` to include your domain
3. OAuth redirect URIs to use your production domain
4. Use environment variables for Client ID/Secret

Example `.env` setup:
```env
GOOGLE_CLIENT_ID=xxx
GOOGLE_SECRET=xxx
GITHUB_CLIENT_ID=xxx
GITHUB_SECRET=xxx
LINKEDIN_CLIENT_ID=xxx
LINKEDIN_SECRET=xxx
```

---

## Troubleshooting

**Issue: "No social account found" on login**
- Ensure the Social Application is created in Django admin
- Check that the provider name matches exactly

**Issue: Redirect URI mismatch**
- Verify the callback URL in OAuth provider settings matches Django
- Use `http://localhost:8000` for local development

**Issue: Email already exists**
- Social OAuth accounts are linked if email matches
- Allow password-less login via OAuth for existing users

