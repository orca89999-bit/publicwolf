// 角色技能提示组件
'use client'

import { useState } from 'react'
import { ROLE_INFO } from '@/types/role'
import type { Role } from '@/types/role'
import { cn } from '@/lib/utils'

interface RoleTooltipProps {
  role: Role
  children: React.ReactNode
  className?: string
}

export function RoleTooltip({ role, children, className }: RoleTooltipProps) {
  const [isOpen, setIsOpen] = useState(false)
  const roleInfo = ROLE_INFO[role]

  return (
    <div
      className={cn('relative inline-block', className)}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {children}

      {/* 提示框 */}
      {isOpen && (
        <div className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 animate-fade-in">
          <div className="bg-dark-900 border border-dark-600 rounded-lg p-4 shadow-xl">
            {/* 角色名称 */}
            <div className="flex items-center gap-2 mb-2">
              <h4 className="text-white font-bold">{roleInfo.name}</h4>
              <span
                className={cn(
                  'text-xs px-2 py-0.5 rounded',
                  roleInfo.camp === 'werewolf'
                    ? 'bg-red-600 text-white'
                    : 'bg-blue-600 text-white'
                )}
              >
                {roleInfo.camp === 'werewolf' ? '狼人阵营' : '好人阵营'}
              </span>
            </div>

            {/* 角色描述 */}
            <p className="text-gray-300 text-sm mb-3">{roleInfo.description}</p>

            {/* 技能列表 */}
            {roleInfo.abilities.length > 0 && (
              <div>
                <div className="text-xs text-gray-400 mb-1">技能：</div>
                <ul className="text-sm text-gray-300 space-y-1">
                  {roleInfo.abilities.map((ability, index) => (
                    <li key={index} className="flex items-start gap-1">
                      <span className="text-primary-400">•</span>
                      <span>{ability}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
          {/* 小箭头 */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-px">
            <div className="border-8 border-transparent border-t-dark-900"></div>
          </div>
        </div>
      )}
    </div>
  )
}


