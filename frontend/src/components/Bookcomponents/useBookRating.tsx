import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import useUser from '../Hooks/useUser';
import api from '@/services/api';

interface RatingProp {
    id: string;
    user: string;
    book: string;
    rating: number;
}
const useBookRating = () => {
    const { bookId } = useParams()
    const [ratings, setRating] = useState<RatingProp []>([])

    const fetchBookRating = async () => {
        const url = "books/rating-list/"
        try {
            const response = await api.get(url,{
                headers: {
                    "Content-Type": "application/json"
                }
            })
            const rating_data = response.data.filter((r: RatingProp) => r.book === bookId)

            setRating(rating_data)
        }catch(err: any){
            console.error("fetch rating error", err.response?.data || err.message)
        }
    }
    useEffect(() => {
        fetchBookRating()
    },[bookId])

  return { ratings }
}

export default useBookRating