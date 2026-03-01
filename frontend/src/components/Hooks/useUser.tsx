import {useState, useEffect} from 'react'
import api from '@/services/api';
import { useNavigate } from 'react-router-dom';

interface userProp {
    id: string;
    username: string;
    email: string;
    bio: string;
    avatar: string;
    favorite_book: string;
    profile: string;
}
const useUser = () => {
    const [user, setUser] = useState<userProp | null>(null)
    const [loading, setLoading] = useState<boolean>(false)
    const navigate = useNavigate()

    useEffect(() => {
        const checkAuth = async () => {
            setLoading(true)
            try {
                const res = await api.get('/auth/check/')
                setUser(res.data.user)
            } catch {
                setUser([])
            }finally{
                setLoading(false)
            }
        }
        checkAuth()
    }, [])
    
    const Logout = async () => {
        try {
            await api.post('/auth/logout/')
        } catch {}
        setUser(null)
        navigate('/')
    }

  return {user, Logout, loading}
}

export default useUser