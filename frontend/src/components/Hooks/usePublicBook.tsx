import { useEffect, useState } from 'react'
import api from '@/services/api'
import formatDate from '../Others/formatDate';

interface GenreProp {
    id: string;
    name: string;
    slug: string;
    description: string;
}

interface BookProp {
    id: string
    author_name: string;
    slug: string;
    title: string;
    content: string;
    genre: GenreProp[]
    cover_image: string;
    is_full_cover: boolean;
    isPublic: boolean
    is_published: boolean
    updated_at: string;
    description: string;
    average_rating: number;
    rating_count: number;
}

const usePublicBook = () => {
    const [books, setBooks] = useState<BookProp[]>([])
    const [loading, setLoading] = useState<boolean>(false)

    const ListBooks = async () => {
        setLoading(true)
        const url = "books/published/"
        try {
            const response = await api.get(url, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            const bookdata = response.data
            setBooks(bookdata)
        }catch(err: any){
            console.error("error", err.response.data || err.message)
        }finally{
            setLoading(false)
        }
    }
    useEffect(() => {
        ListBooks()
    },[])
  return { books, loading}
}

export default usePublicBook