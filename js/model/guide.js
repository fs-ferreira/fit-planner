'use strict'

const GuidePreference = (() => {
  const key='hyrox-guide-v1'
  function shouldOpen(){
    try { return localStorage.getItem(key)!=='seen' }
    catch { return true }
  }
  function markSeen(){
    try { localStorage.setItem(key,'seen') }
    catch { /* O guia também funciona quando o navegador bloqueia o armazenamento. */ }
  }
  return {shouldOpen,markSeen}
})()
