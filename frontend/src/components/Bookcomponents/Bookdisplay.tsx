import usePublicBook from '../Hooks/usePublicBook'
import { useParams } from 'react-router-dom'
import { Box, Heading, Spinner, Center, Text, HStack } from '@chakra-ui/react'
import DisplayContent from '../Chakraeditor/DisplayContent'

interface BookProp {
  id: string
  author_name: string
  slug: string
  title: string
  content?: string
  cover_image: string
}

const Bookdisplay = () => {
  const { books, loading } = usePublicBook()
  const { bookslug, bookId } = useParams()

  if (loading) {
    return (
      <Center h="80vh">
        <Spinner size="xl" color="orange.400" thickness="3px" />
      </Center>
    )
  }

  const filtered: BookProp[] = books?.filter(
    (b: BookProp) => b.id === bookId && b.slug === bookslug
  ) ?? []

  if (!filtered.length) {
    return (
      <Center h="80vh">
        <Text color="gray.500" fontSize="lg">Book not found.</Text>
      </Center>
    )
  }

  return (
    <Box>
      {filtered.map((b: BookProp) => (
        <Box key={b.id}>
            <Box shadow={"3px 3px 15px 5px #966919"} p={"10px"} mb={"20px"} rounded={"5px"}>
                <Heading textAlign={"center"} fontFamily={"SemiBold"} fontWeight={"bold"} fontSize={"20px"} textTransform={"uppercase"}>{b.title}</Heading>
            </Box>
            <Box shadow={"3px 3px 15px 5px #0f0e0b"} rounded={"5px"}>
                <DisplayContent content={b.content}/>
            </Box>
        </Box>
      ))}
    </Box>
  )
}

export default Bookdisplay