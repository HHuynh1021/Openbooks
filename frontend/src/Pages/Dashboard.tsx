import NavBar from '@/components/Others/NavBar'
import { Box, Container } from '@chakra-ui/react'
import { Outlet } from 'react-router-dom'


const Dashboard = () => {
  return (
    <Box w={"90vw"} minHeight={"100vh"} mx={"auto"}>
      <NavBar/>
      <Box w={"90%"} mx={"auto"}>
        <Outlet/>
      </Box>
    </Box>
  )
}

export default Dashboard