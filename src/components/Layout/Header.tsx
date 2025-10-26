import { Menu, LogOut } from 'lucide-react'
import { useApp } from '@/contexts/AppContext'
import NotificationsDropdown from '@/components/NotificationsDropdown'

interface HeaderProps {
  onToggleSidebar: () => void
  isCollapsed: boolean
}

function Header ({ onToggleSidebar }: HeaderProps) {
  const { logout } = useApp()
  
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <NotificationsDropdown />

          {/* User Menu */}
          <div className="flex items-center gap-3">
            <button
              onClick={logout}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header

