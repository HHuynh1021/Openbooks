import { useEffect, useState } from 'react'
import api from '@/services/api'

interface GenreProp {
    id: string;
    name: string;
    slug: string;
    description: string;
}

const useGenre = () => {
    const [genres, setGenres] = useState<GenreProp[]>([])
    const [isLoading, setIsLoading] = useState(false)

    const fetchGenres = async () => {
        setIsLoading(true)
        const url = "books/genre/"
        try {
            const resp = await api.get(url)
            const data = resp.data
            setGenres(data)
        }catch (err: any) {
            console.error("error", err.resp.data || err.message)
            
        }finally{
            setIsLoading(false)
        }
    }
    useEffect(() => {
        fetchGenres()
    },[])
  return { genres, isLoading}
}

export default useGenre