import { Container, Typography, Box } from '@mui/material'

function CreateCapsulePage() {
  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Create Time Capsule
        </Typography>
        <Typography variant="body1">
          Create capsule form will be implemented here
        </Typography>
      </Box>
    </Container>
  )
}

export default CreateCapsulePage