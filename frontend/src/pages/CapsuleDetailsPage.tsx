import { Container, Typography, Box } from '@mui/material'

function CapsuleDetailsPage() {
  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Capsule Details
        </Typography>
        <Typography variant="body1">
          Capsule details will be displayed here
        </Typography>
      </Box>
    </Container>
  )
}

export default CapsuleDetailsPage