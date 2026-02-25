import React from 'react'
import NavBar from '../1.Navigation/1.navbar.jsx'
import ClassHero from '../4.Classes/2.ClassesHero.jsx'

const Classes = () => {
  return (
    <div className='w-full h-screen bg-black '>
        <NavBar/>
        
        <div><ClassHero/></div>
    </div>
  )
}

export default Classes