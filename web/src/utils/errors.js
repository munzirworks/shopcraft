export function formatApiError(err, fallback = 'Something went wrong, please try again.') {
  const data = err.response?.data
  if (data?.errors) {
    return Object.values(data.errors).flat().join(' ')
  }
  return data?.message ?? fallback
}
