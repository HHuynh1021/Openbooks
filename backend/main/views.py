from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import logout as auth_logout
from django.views.decorators.http import require_http_methods

def check_auth(request):
    """Check if user is authenticated"""
    if request.user.is_authenticated:
        return JsonResponse({
            'authenticated': True,
            'user': {
                'id': request.user.id,
                'email': request.user.email,
                'username': request.user.username,
            }
        })
    return JsonResponse({'authenticated': False}, status=401)

@require_http_methods(["POST"])
def logout_view(request):
    """Log out the current user"""
    auth_logout(request)
    response = JsonResponse({'detail': 'Logged out successfully'})
    response.delete_cookie('sessionid')
    return response

def fetch_user(request):
    if request.user.is_authenticated:
        return JsonResponse({
            'email': request.user.email,
            'username': request.user.username,
        })
    return JsonResponse({'error': 'User not authenticated'}, status=401)