import { useEffect, useState } from 'react'
import api from '@/services/api'

interface GenreProp {
    id: string;
    name: string;
    slug: string;
    description: string;
}

interface BookProp {
    id: string
    author: string;
    slug: string;
    title: string;
    genre: GenreProp
    cover_image: string;
    is_full_cover: boolean;
    isPublic: boolean
    is_published: boolean
}

const useMyBook = () => {
    const [books, setBooks] = useState<BookProp[]>([])
    const [isLoading, setIsLoading] = useState(false)
    
    const fetchMybooks = async () => {
        setIsLoading(true)
        const url = "/books/my/"
        try {
            const res = await api.get(url)
            const mybook_data = res.data
            setBooks(mybook_data)
        }catch (error: any) {
            console.error("fetch my books error", error.response?.data || error.message)
        }finally {
            setIsLoading(false)
        }
    }
    useEffect(() => {
        const fetchData = async () => {
            await fetchMybooks();
        };
        fetchData();
    }, [])
  return {books, isLoading}
}

export default useMyBook