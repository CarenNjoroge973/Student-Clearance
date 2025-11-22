import React from 'react'

import { Outlet } from 'react-router-dom'
import ClearanceHeader from './header'
function ClearanceHomeLayout() {
  return (
    <div className='flex flex-col bg-white overflow-hidden' >
    {/* common Header Components */}
    <ClearanceHeader />
    <main className='flex flex-col w-full' >
    <Outlet />
    </main>
    </div>
  )
}

export default ClearanceHomeLayout
