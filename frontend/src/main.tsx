// @ts-ignore: react typings may be missing in this environment
import React from 'react'
import ReactDOM from 'react-dom'
// @ts-ignore: side-effect import of CSS without type declarations
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')
if (root) {
  ReactDOM.render(
    React.createElement(
      React.StrictMode,
      null,
      React.createElement(App, null)
    ),
    root
  )
}
