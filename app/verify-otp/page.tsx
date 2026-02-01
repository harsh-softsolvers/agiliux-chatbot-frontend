import { Suspense } from 'react'
import VerifyOtpComponent from './com'

function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyOtpComponent />
    </Suspense>
  )
}

export default Page