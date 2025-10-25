import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { NAV_ITEMS } from '@/utils/constants';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  CreditCard,
  GraduationCap, 
  BarChart3, 
  Settings,
  Bell,
  MessageCircle,
  ChevronDown
} from 'lucide-react';

const iconMap = {
  LayoutDashboard,
  BookOpen,
  Users,
  CreditCard,
  GraduationCap,
  BarChart3,
  Settings,
  Bell,
  MessageCircle,
};

interface SidebarProps {
  isCollapsed: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed }) => {
  return (
    <div className={cn(
      "bg-white border-l border-gray-200 transition-all duration-300 flex flex-col",
      isCollapsed ? "w-16" : "w-64"
    )}>
      {/* Logo */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm border border-gray-200">
            <img 
              src="/images/icons/Group 18.svg" 
              alt="INNO Courses Logo" 
              className="w-5 h-5"
            />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="text-lg font-bold text-gray-900">INNO Courses</h1>
              <p className="text-xs text-gray-500">Dashboard</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {NAV_ITEMS.map((item: any) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap];
          
          return (
            <div key={item.title}>
              <NavLink
                to={item.href}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary-50 text-primary-700 border-r-2 border-primary-600"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  )
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && (
                  <>
                    <span className="flex-1">{item.title}</span>
                    {item.children && (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </>
                )}
              </NavLink>
              
              {/* Submenu */}
              {item.children && !isCollapsed && (
                <div className="mr-6 mt-1 space-y-1">
                  {item.children.map((child: any) => (
                    <NavLink
                      key={child.href}
                      to={child.href}
                      className={({ isActive }) =>
                        cn(
                          "block px-3 py-2 text-sm rounded-lg transition-colors",
                          isActive
                            ? "bg-primary-50 text-primary-700"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )
                      }
                    >
                      {child.title}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User Profile */}
      {/* <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <Users className="w-4 h-4 text-gray-600" />
          </div>
          {!isCollapsed && (
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900"> </p>
              <p className="text-xs text-gray-500">مدير النظام</p>
            </div>
          )}
        </div>
      </div> */}
    </div>
  );
};

export default Sidebar;
