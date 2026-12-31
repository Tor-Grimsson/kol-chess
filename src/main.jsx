import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ModalProvider } from '@kolkrabbi/kol-component'
import { hideLoaderApp, installPointerFocus } from '@kolkrabbi/kol-framework'
import './index.css'
import './lib/cloud.js'
import Frame from './screens/Frame.jsx'
import Home from './screens/Home.jsx'
import Games from './screens/Games.jsx'
import Analysis from './screens/Analysis.jsx'
import Play from './screens/Play.jsx'
import DatabaseHome from './database/DatabaseHome.jsx'
import Stats from './screens/Stats.jsx'
import Docs from './screens/Docs.jsx'
import Insights from './screens/Insights.jsx'

/** The address the screens had before they stood at the root: `/a/<screen>` lands on `/<screen>`, its query and state kept. */
const FromA = () => {
  const { pathname, search, hash, state } = useLocation()
  return <Navigate to={{ pathname: pathname.replace(/^\/a\/*/, '/'), search, hash }} state={state} replace />
}

installPointerFocus()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ModalProvider>
        <Routes>
          <Route element={<Frame base="" homes={['', 'games']} />}>
            <Route index element={<Home />} />
            <Route path="analysis" element={<Analysis />} />
            <Route path="games" element={<Games />} />
            <Route path="database" element={<DatabaseHome />} />
            <Route path="stats" element={<Stats />} />
            <Route path="play" element={<Play />} />
            <Route path="docs/insights" element={<Insights />} />
            <Route path="docs/*" element={<Docs />} />
            <Route path="bot" element={<Navigate to="/docs/bot" replace />} />
            <Route path="insights" element={<Navigate to="/docs/insights" replace />} />
            <Route path="settings" element={<Home />} />
          </Route>
          <Route path="a/*" element={<FromA />} />
          <Route path="b/*" element={<Navigate to="/" replace />} />
        </Routes>
      </ModalProvider>
    </BrowserRouter>
  </StrictMode>,
)

hideLoaderApp()
