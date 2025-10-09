import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full text-center space-y-8 animate-fade-in">
        {/* Logo和标题 */}
        <div className="space-y-4">
          <h1 className="text-6xl font-bold text-white tracking-tight">
            Public<span className="text-primary-500">Wolf</span>
          </h1>
          <p className="text-xl text-gray-300">
            AI虚拟人陪你玩狼人杀
          </p>
        </div>

        {/* 功能介绍 */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="bg-dark-800/50 p-6 rounded-lg backdrop-blur">
            <div className="text-4xl mb-4">🎮</div>
            <h3 className="text-lg font-semibold text-white mb-2">随时开局</h3>
            <p className="text-gray-400 text-sm">
              无需等待其他玩家，AI陪你随时开始游戏
            </p>
          </div>
          <div className="bg-dark-800/50 p-6 rounded-lg backdrop-blur">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-lg font-semibold text-white mb-2">智能AI</h3>
            <p className="text-gray-400 text-sm">
              AI虚拟人模拟真实玩家，逻辑清晰
            </p>
          </div>
          <div className="bg-dark-800/50 p-6 rounded-lg backdrop-blur">
            <div className="text-4xl mb-4">⚙️</div>
            <h3 className="text-lg font-semibold text-white mb-2">自由配置</h3>
            <p className="text-gray-400 text-sm">
              支持9-18人，自定义角色配置
            </p>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-4 justify-center mt-12">
          <Link
            href="/game"
            className="px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors"
          >
            开始游戏
          </Link>
          <Link
            href="/history"
            className="px-8 py-4 bg-dark-700 hover:bg-dark-600 text-white rounded-lg font-semibold transition-colors"
          >
            历史对局
          </Link>
        </div>

        {/* 底部信息 */}
        <div className="mt-16 text-gray-500 text-sm">
          <p>基于Next.js 14 + Vercel + Pusher + Coze AI</p>
        </div>
      </div>
    </main>
  )
}


