import { Box, Container, HStack, Text, Button, Stack } from '@chakra-ui/react'
import { useNavigate } from 'react-router'
import useProfile from '@/components/Hooks/useProfile'
import useUser from '@/components/Hooks/useUser'
import Profile from '@/components/Usercomponents/Profile'


const Home = () => {
  const { user } = useUser()
  const { profile } = useProfile()
  const navigate = useNavigate()

  console.log("profile data: ", profile)

  const handleRead = () => {
    
    navigate("/library/reading-books")
  }
  const handleWrite = () => {
    navigate("/library/my-books/creating-new-book")
  }
  return (
    <Container minHeight={"100vh"}>
      <Stack flexDirection={"row"}>
        <Box>
            <Profile/>
        </Box>
        {/* <Box my={"20px"}>
          <HStack>
            <Text>Welcome back</Text>
            <Text fontWeight={"bold"} textTransform={"capitalize"}>{user?.username}!</Text>
            <Text>What would you like to do today:</Text>
            <Button onClick={handleRead}>Read</Button>
            <Button onClick={handleWrite}>Write</Button>
          </HStack>
        </Box> */}
      </Stack>
    </Container>
  )
}

export default Home