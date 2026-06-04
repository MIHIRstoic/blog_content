/** @jsx React.createElement */
import React from 'react'

// Minimal router fallback so this file works when react-router-dom is not installed.

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any
    }
  }
}

// Fallback local components to avoid missing-module errors during development.
const Signup = () => <div>Signup page (placeholder)</div>
const Signin = () => <div>Signin page (placeholder)</div>
const Blog = ({ id }: { id?: string }) => (
  <div>Blog page (placeholder) id={id}</div>
)

function App() {
  // Simple pathname based rendering to avoid requiring react-router-dom.
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/'

  if (pathname.startsWith('/signup')) return <Signup />
  if (pathname.startsWith('/signin')) return <Signin />
  if (pathname.startsWith('/blog/')) {
    const id = pathname.replace('/blog/', '')
    return <Blog id={id} />
  }

  // Default fallback
  return <div>Home (placeholder)</div>
}

export default App