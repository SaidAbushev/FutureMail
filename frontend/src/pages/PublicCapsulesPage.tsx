import { Container, Typography, Box } from '@mui/material'

function PublicCapsulesPage() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Public Time Capsules
        </Typography>
        <Typography variant="body1">
          Public capsules will be displayed here
        </Typography>
      </Box>
    </Container>
  )
}

export default PublicCapsulesPage