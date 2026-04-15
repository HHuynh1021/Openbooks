from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

from core.utils import custom_id

def default_id():
    return custom_id()
class Profile(models.Model):
    id = models.CharField(primary_key=True, default=default_id, max_length=255, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to="profile_avatar/", blank=True, null=True)
    favorite_books = models.ManyToManyField("books.Book", blank=True, related_name="profile_favorites")
    favorite_authors = models.ManyToManyField(User, blank=True, related_name="profile_favorites")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Profile"
@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.create(user=instance)

# Auto-save profile when user is saved
@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    # ✅ Check if profile exists before trying to save
    if hasattr(instance, 'profile'):
        instance.profile.save()
    else:
        # Create profile if it doesn't exist
        Profile.objects.create(user=instance)