import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  // 状态管理
  const [isTesting, setIsTesting] = useState(false)
  const [testCompleted, setTestCompleted] = useState(false)
  const [networkInfo, setNetworkInfo] = useState({
    ip: '',
    city: '',
    networkType: '',
    signalStrength: '',
    signalDbm: '-61dbm',
    isProxy: '否',
    isSlowNetwork: '否'
  })
  const [deviceInfo, setDeviceInfo] = useState({
    brand: '小米',
    model: 'M293003899AC',
    os: 'Android 11',
    platform: 'Android',
    performance: '40',
    memory: '12GB',
    cpuCores: '骁龙888PLUS',
    isWifiEnabled: '关'
  })
  const [userInfo, setUserInfo] = useState({
    name: '李医生',
    id: 'DOCTOR123456'
  })
  const [diagnoseTime, setDiagnoseTime] = useState('')
  const [testResults, setTestResults] = useState({
    filePreview: {
      time: '10228ms',
      status: '状态 403 预期 403',
      label: '超时',
      labelClass: 'label-timeout'
    },
    fileUpload: {
      time: '8808ms',
      status: '状态 403 预期 403',
      label: '超时',
      labelClass: 'label-timeout'
    },
    doctorEnd: {
      time: '108ms',
      status: '状态 403 预期 403',
      label: '错误',
      labelClass: 'label-error',
      tooltip: '医生端请求格式错误或请求参数不正确'
    },
    clientEnd: {
      time: '10218ms',
      status: '状态 403 预期 403',
      label: '错误',
      labelClass: 'label-error',
      tooltip: '客户端请求格式错误或请求参数不正确'
    }
  })

  // 初始化时获取网络和设备信息
  useEffect(() => {
    fetchNetworkInfo()
    fetchDeviceInfo()
    setCurrentTime()
  }, [])

  // 设置当前时间
  const setCurrentTime = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    const seconds = String(now.getSeconds()).padStart(2, '0')
    setDiagnoseTime(`${year}-${month}-${day} ${hours}:${minutes}:${seconds}`)
  }

  // 获取网络信息
  const fetchNetworkInfo = async () => {
    try {
      // 获取IP和城市信息
      const ipResponse = await axios.get('http://ip-api.com/json/')
      if (ipResponse.data.status === 'success') {
        setNetworkInfo(prev => ({
          ...prev,
          ip: ipResponse.data.query,
          city: `${ipResponse.data.city}, ${ipResponse.data.country}`
        }))
      }

      // 获取网络连接信息
      if (navigator.connection) {
        const connection = navigator.connection
        const effectiveType = connection.effectiveType
        const rtt = connection.rtt
        const downlink = connection.downlink

        let networkType = effectiveType
        let isSlowNetwork = '否'
        let signalStrength = '良好'
        let signalDbm = '-61dbm'

        // 判断网络类型
        if (effectiveType.includes('4g')) {
          networkType = '4G'
        } else if (effectiveType.includes('3g')) {
          networkType = '3G'
        } else if (effectiveType.includes('2g')) {
          networkType = '2G'
        } else if (effectiveType.includes('5g')) {
          networkType = '5G'
        } else {
          networkType = 'WiFi'
        }

        // 判断是否为弱网
        if (rtt > 300 || downlink < 0.5) {
          isSlowNetwork = '是'
          signalStrength = '较差'
          signalDbm = '-614dbm'
        } else if (rtt > 100 || downlink < 2) {
          signalStrength = '一般'
        }

        // 判断是否使用WiFi
        if (navigator.connection.type === 'wifi') {
          setDeviceInfo(prev => ({ ...prev, isWifiEnabled: '开' }))
        } else {
          setDeviceInfo(prev => ({ ...prev, isWifiEnabled: '关' }))
        }

        setNetworkInfo(prev => ({
          ...prev,
          networkType,
          signalStrength,
          signalDbm,
          isSlowNetwork
        }))
      }
    } catch (error) {
      console.error('获取网络信息失败:', error)
    }
  }

  // 获取设备信息
  const fetchDeviceInfo = () => {
    const userAgent = navigator.userAgent
    let brand = '小米'
    let model = 'M293003899AC'
    let os = 'Android 11'
    let platform = 'Android'

    // 解析操作系统
    if (userAgent.includes('Windows')) {
      os = 'Windows'
      if (userAgent.includes('Windows NT 10.0')) os += ' 10/11'
      else if (userAgent.includes('Windows NT 6.3')) os += ' 8.1'
      else if (userAgent.includes('Windows NT 6.2')) os += ' 8'
      else if (userAgent.includes('Windows NT 6.1')) os += ' 7'
      brand = 'PC'
      model = 'PC'
      platform = 'PC'
    } else if (userAgent.includes('Mac OS X')) {
      os = 'macOS'
      const versionMatch = userAgent.match(/Mac OS X (\d+_\d+)/)
      if (versionMatch) {
        os += ' ' + versionMatch[1].replace('_', '.')
      }
      brand = 'Apple'
      model = 'Mac'
      platform = 'macOS'
    } else if (userAgent.includes('Android')) {
      os = 'Android'
      const versionMatch = userAgent.match(/Android (\d+(?:\.\d+)*)/)
      if (versionMatch) {
        os += ' ' + versionMatch[1]
      }
      // 解析Android设备品牌和型号
      const brandMatch = userAgent.match(/(?:;\s)([\w\s]+)(?:\sBuild\/)/)
      if (brandMatch) {
        const deviceName = brandMatch[1].trim()
        if (deviceName.includes(' ')) {
          [brand, model] = deviceName.split(' ')
        } else {
          brand = deviceName
        }
      }
    } else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) {
      os = userAgent.includes('iPhone') ? 'iOS (iPhone)' : 'iOS (iPad)'
      const versionMatch = userAgent.match(/OS (\d+_\d+)/)
      if (versionMatch) {
        os += ' ' + versionMatch[1].replace('_', '.')
      }
      brand = 'Apple'
      model = userAgent.includes('iPhone') ? 'iPhone' : 'iPad'
    }

    // 解析客户端平台
    if (userAgent.includes('Chrome')) {
      platform = 'Chrome'
    } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
      platform = 'Safari'
    } else if (userAgent.includes('Firefox')) {
      platform = 'Firefox'
    } else if (userAgent.includes('Edge')) {
      platform = 'Edge'
    } else if (userAgent.includes('Trident') || userAgent.includes('MSIE')) {
      platform = 'Internet Explorer'
    }

    // 获取设备性能信息
    const memory = navigator.deviceMemory ? `${navigator.deviceMemory} GB` : '12GB'
    const cpuCores = navigator.hardwareConcurrency ? navigator.hardwareConcurrency : '8'

    // 简单的FPS测试
    let fps = '40'
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      let lastTime = performance.now()
      let frameCount = 0
      
      const measureFPS = (currentTime) => {
        frameCount++
        const elapsed = currentTime - lastTime
        if (elapsed >= 1000) {
          fps = Math.round((frameCount * 1000) / elapsed).toString()
          lastTime = currentTime
          frameCount = 0
          return
        }
        requestAnimationFrame(measureFPS)
      }
      
      requestAnimationFrame(measureFPS)
    } catch (error) {
      console.error('FPS测试失败:', error)
    }

    setDeviceInfo({
      brand,
      model,
      os,
      platform,
      performance: fps,
      memory,
      cpuCores: cpuCores === '8' ? '骁龙888PLUS' : cpuCores,
      isWifiEnabled: deviceInfo.isWifiEnabled
    })
  }

  // 连通性测试
  const runConnectivityTest = async () => {
    setIsTesting(true)
    setTestCompleted(false)

    // 模拟测试过程
    try {
      // 模拟5秒的测试时间
      await new Promise(resolve => setTimeout(resolve, 5000))
      
      // 重新获取网络信息
      await fetchNetworkInfo()
      setCurrentTime()
      
      setTestCompleted(true)
    } catch (error) {
      console.error('连通性测试失败:', error)
      setTestCompleted(true)
    } finally {
      setIsTesting(false)
    }
  }

  // 刷新测试
  const refreshTest = () => {
    runConnectivityTest()
  }

  // 返回按钮处理
  const handleBack = () => {
    // 实际项目中这里应该有返回上一页的逻辑
    console.log('返回上一页')
  }

  return (
    <div className="app-container">
      {/* 顶部标题栏 */}
      <div className="header">
        <div className="header-left">
          <button className="back-button" onClick={handleBack}>
            <span className="back-arrow">←</span>
          </button>
          <h1 className="header-title">网络诊断</h1>
        </div>
        <div className="header-right">
          <button className="menu-button">
            <span className="menu-icon">⋮</span>
          </button>
          <button className="settings-button">
            <span className="settings-icon">⚙</span>
          </button>
        </div>
      </div>

      {/* 用户信息栏 */}
      <div className="user-info-bar">
        <div className="user-avatar">
          <span className="avatar-initial">李</span>
        </div>
        <div className="user-details">
          <div className="user-name">{userInfo.name}</div>
          <div className="diagnose-time">{diagnoseTime}</div>
        </div>
      </div>

      {/* 连通性测试模块 */}
      <div className="module connectivity-module">
        <div className="module-header">
          <h2 className="module-title">连通性测试</h2>
          {testCompleted && (
            <button className="retest-button" onClick={refreshTest}>
              点击重测
            </button>
          )}
        </div>
        
        {isTesting ? (
          <div className="testing-container">
            <div className="loading-animation">
              <div className="loading-circle">
                <span className="loading-letter">D</span>
              </div>
            </div>
            <p className="testing-text">正在进行检测，大约需要5S，请稍等～</p>
          </div>
        ) : testCompleted ? (
          <div className="test-results-container">
            <div className="test-result-item">
              <div className="test-item-header">
                <span className="test-item-title">文件预览</span>
                <span className={`test-label ${testResults.filePreview.labelClass}`}>
                  {testResults.filePreview.label}
                </span>
              </div>
              <div className="test-item-details">
                <span className="test-time">{testResults.filePreview.time}</span>
                <span className="test-status">{testResults.filePreview.status}</span>
              </div>
            </div>
            
            <div className="test-result-item">
              <div className="test-item-header">
                <span className="test-item-title">文件上传</span>
                <span className={`test-label ${testResults.fileUpload.labelClass}`}>
                  {testResults.fileUpload.label}
                </span>
              </div>
              <div className="test-item-details">
                <span className="test-time">{testResults.fileUpload.time}</span>
                <span className="test-status">{testResults.fileUpload.status}</span>
              </div>
            </div>
            
            <div className="test-result-item">
              <div className="test-item-header">
                <span className="test-item-title">医生端</span>
                <span className={`test-label ${testResults.doctorEnd.labelClass}`}>
                  {testResults.doctorEnd.label}
                </span>
              </div>
              <div className="test-item-details">
                <span className="test-time">{testResults.doctorEnd.time}</span>
                <span className="test-status">{testResults.doctorEnd.status}</span>
              </div>
              {testResults.doctorEnd.tooltip && (
                <div className="test-tooltip">
                  {testResults.doctorEnd.tooltip}
                </div>
              )}
            </div>
            
            <div className="test-result-item">
              <div className="test-item-header">
                <span className="test-item-title">客户端</span>
                <span className={`test-label ${testResults.clientEnd.labelClass}`}>
                  {testResults.clientEnd.label}
                </span>
              </div>
              <div className="test-item-details">
                <span className="test-time">{testResults.clientEnd.time}</span>
                <span className="test-status">{testResults.clientEnd.status}</span>
              </div>
              {testResults.clientEnd.tooltip && (
                <div className="test-tooltip">
                  {testResults.clientEnd.tooltip}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="no-test-yet">
            <button onClick={runConnectivityTest} className="start-test-button">开始测试</button>
          </div>
        )}
      </div>

      {/* 网络情况模块 */}
      <div className="module network-module">
        <h2 className="module-title">网络情况</h2>
        <div className="info-table">
          <div className="info-row">
            <div className="info-label">网络类型</div>
            <div className="info-value">{networkInfo.networkType}</div>
          </div>
          <div className="info-row">
            <div className="info-label">是否使用代理</div>
            <div className="info-value">{networkInfo.isProxy}</div>
          </div>
          <div className="info-row">
            <div className="info-label">信号强度</div>
            <div className="info-value">{networkInfo.signalDbm} 
              {networkInfo.signalStrength === '较差' && (
                <span className="signal-bad">(弱红)</span>
              )}
              {networkInfo.signalStrength === '良好' && (
                <span className="signal-good">(良好)</span>
              )}
            </div>
          </div>
          <div className="info-row">
            <div className="info-label">是否弱网环境</div>
            <div className="info-value">{networkInfo.isSlowNetwork}</div>
          </div>
        </div>
        
        {/* 网络情况提示框 */}
        <div className="tips-box">
          <div className="tips-content">
            <p className="tip-item">1. 信号强度较低，换个信号好的地方再试试吧</p>
            <p className="tip-item">2. 可能使用境外代理，关闭代理后再试试吧</p>
          </div>
        </div>
      </div>

      {/* 设备详情模块 */}
      <div className="module device-module">
        <h2 className="module-title">设备详情</h2>
        <div className="info-table">
          <div className="info-row">
            <div className="info-label">设备品牌</div>
            <div className="info-value">{deviceInfo.brand}</div>
          </div>
          <div className="info-row">
            <div className="info-label">操作系统及版本</div>
            <div className="info-value">{deviceInfo.os}</div>
          </div>
          <div className="info-row">
            <div className="info-label">设备型号</div>
            <div className="info-value">{deviceInfo.model}</div>
          </div>
          <div className="info-row">
            <div className="info-label">客户端平台</div>
            <div className="info-value">{deviceInfo.platform}</div>
          </div>
          <div className="info-row">
            <div className="info-label">设备性能</div>
            <div className="info-value">{deviceInfo.performance}</div>
          </div>
          <div className="info-row">
            <div className="info-label">CPU</div>
            <div className="info-value">{deviceInfo.cpuCores}</div>
          </div>
          <div className="info-row">
            <div className="info-label">设备内存</div>
            <div className="info-value">{deviceInfo.memory}</div>
          </div>
          <div className="info-row">
            <div className="info-label">WiFi开关</div>
            <div className="info-value">{deviceInfo.isWifiEnabled}</div>
          </div>
        </div>
        
        {/* 设备详情提示框 */}
        <div className="tips-box">
          <div className="tips-content">
            <p className="tip-item">1. 设备性能影响，可能较为卡顿</p>
            <p className="tip-item">2. 可能由于开启应用过多导致卡顿，请关闭其他应用再试试</p>
          </div>
        </div>
      </div>

      {/* 用户水印 - 已集成到用户信息栏 */}
    </div>
  )
}

export default App
