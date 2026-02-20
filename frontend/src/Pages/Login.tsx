import { Box, Button, Flex, Heading, Link, Stack, Text } from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/services/api'


const Login = () => {
  const navigate = useNavigate()
  const url = import.meta.env.VITE_BASE_DIR
  console.log("url", url)
  const fallbackUrl = `${url}/accounts/google/login/`
  const googleLoginUrl = import.meta.env.VITE_GOOGLE_LOGIN_URL || fallbackUrl

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        const res = await api.get('/auth/check/')
        if (res.status === 200) {
          navigate('/library')
        }
      } catch (error) {
        console.error('Auth check failed:', error)
      }
    }
    checkAuth()
  }, [navigate])

  return (
    <Flex align="center" justify="center" minH="100vh" px={4}>
      <Box
        w="full"
        maxW="md"
        borderWidth="1px"
        borderRadius="xl"
        p={8}
        boxShadow="lg"
      >
        <Stack gap={"10px"}>
          <Stack textAlign="center">
            <Heading size="lg">Welcome back</Heading>
            <Text color="gray.600">Login with your Google account</Text>
          </Stack>
          <Link href={googleLoginUrl} _hover={{ textDecoration: 'none' }}>
            <Button
              colorScheme="blue"
              size="lg"
              w="full"
            >
              Continue with Google
            </Button>
          </Link>
        </Stack>
      </Box>
    </Flex>
  )
}

export default Login