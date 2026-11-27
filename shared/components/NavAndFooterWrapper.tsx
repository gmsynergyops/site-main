import React, { PropsWithChildren } from 'react'
import { Navbar } from '@features/website/components/Navbar'
import { Footer } from '@features/website/components/Footer'
import { Toaster } from 'sonner'


export const NavAndFooterWrapper = ({children}:PropsWithChildren) => {
  return (
    <div className='w-full'>
        <Navbar/>
        {children}
        <Toaster richColors={true} duration={3000} position='top-center' className='z-[999]' />
        <Footer/>
    </div>
  )
}
