import { useState, useEffect } from 'react'
import api from '@/services/api'

interface ProfileProp {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    profile: {
        bio: string;
        avatar: string;
        favorite_books: string[];
    }
}

const useProfile = () => {
    const [profile, setProfile] = useState<ProfileProp | null>(null)
    const [loading, setLoading] = useState<boolean>(false)

    const fetchProfile = async () => {
        setLoading(true)
        try {
            const response = await api.get('profile/')
            setProfile(response.data)
        } catch (err: any) {
            console.error("error", err.response?.data || err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProfile()
    }, [])  // ✅ safe now since profile/ doesn't need a user ID

    return { profile, loading, refetch: fetchProfile }
}

export default useProfile