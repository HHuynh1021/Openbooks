import NavBar from '@/components/Others/NavBar'
import { Box, Container } from '@chakra-ui/react'
import { Outlet } from 'react-router-dom'


const Dashboard = () => {
  return (
    <Box w={"1500px"} minHeight={"100vh"}>
      <NavBar/>
      <Box w={"900px"} mx={"auto"}>
        <Outlet/>
      </Box>
    </Box>
  )
}

export default Dashboard