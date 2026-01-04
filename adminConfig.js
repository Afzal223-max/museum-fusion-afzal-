export const ADMIN_CREDENTIALS = {
  username: 'AFZAL',
  email: 'adminafza22@gmail.com',
  password: 'ADMIN1234'
}

export const isAdmin = (user) => {
  if (!user) return false
  return user.isAdmin === true || 
         user.email?.toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase() ||
         user.username?.toUpperCase() === ADMIN_CREDENTIALS.username.toUpperCase()
}
