import { Container, Typography, Box } from '@mui/material'

function ProfilePage() {
  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Profile
        </Typography>
        <Typography variant="body1">
          User profile management will be implemented here
        </Typography>
      </Box>
    </Container>
  )
}

export default ProfilePage