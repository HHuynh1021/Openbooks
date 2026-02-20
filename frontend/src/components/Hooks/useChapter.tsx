import {useEffect, useState}from 'react'
import { useParams } from 'react-router-dom'
import api from '@/services/api';

interface ChapterProp {
    id: string;
    book: string;
    title: string;
    content: string;
    order: number;
    is_published: boolean; 
}

const useChapter = () => {
    const { bookslug, bookId } = useParams()
    const [chapters, setChapters] = useState<ChapterProp[]>([])
    const [isLoading, setIsLoading] = useState<boolean>(false)
    
    const fetchChapter = async () => {
        if (!bookId || !bookslug) return
        setIsLoading(true)
        try {
            const response = await api.get(`/chapters/list/${bookId}/`)
            const chapter_data = response.data
            // console.log("chapter_data hooks: ", chapter_data)
            setChapters(chapter_data)
        } catch (error) {
            console.error("Error fetching chapters:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchChapter()
    }, [bookId, bookslug])

  return {chapters, isLoading}
}

export default useChapter