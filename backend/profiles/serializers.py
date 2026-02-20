# serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile

class ProfileSerializer(serializers.ModelSerializer):
    favorites_book_names = serializers.SerializerMethodField()
    class Meta:
        model = Profile
        fields = "__all__"
        read_only_fields = ['id']
    def get_favorites_book_names(self, obj):
        return [book.title for book in obj.favorite_books.all()]
class UserSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer()
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'profile']
        read_only_fields = ['id']
    
    def update(self, instance, validated_data):
        profile_data = validated_data.pop('profile', None)
        
        # Update user fields
        instance.username = validated_data.get('username', instance.username)
        instance.email = validated_data.get('email', instance.email)
        instance.first_name = validated_data.get('first_name', instance.first_name)
        instance.last_name = validated_data.get('last_name', instance.last_name)
        instance.save()
        
        # Update profile fields
        if profile_data:
            profile = instance.profile
            profile.avatar = profile_data.get('avatar', profile.avatar)
            profile.bio = profile_data.get('bio', profile.bio)
            profile.save()
        
        return instance