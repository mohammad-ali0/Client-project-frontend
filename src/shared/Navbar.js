"use client";

import UserMenu from "@/components/ui/UserMenu";
import { useLanguage } from "@/context/LanguageContext";
import {
  resetSelectedUser,
  selectTotalUnreadCount,
  fetchAllChatsSilent,
} from "@/features/user/chatSlice";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";

const privet = ["/login", "/sign-up", "/forgot-password", "/reset-password"];

const Navbar = () => {
  const { t } = useLanguage();
  const pathName = usePathname();
  const dispatch = useDispatch();
  const isPaymentVerifyPage = pathName === "/verify-payment";
  const router = useRouter();
  const { profile, status } = useSelector((state) => state.profile);

  const navList = [
    { name: t("nav.findPartner"), url: "community" },
    { name: t("nav.chat"), url: "chat" },
    { name: t("nav.natureNews"), url: "nature-news" },
    { name: "Learn", url: "learning" },
    { name: "Prices", url: "subscription" },
    {
      name: "Features",
      children: [
        { name: "Daily challenge", url: "daily-challenge" },
        { name: "Today's Challenge", url: "todays-challenge" },
        { name: "Community Feed", url: "community-feed" },
        { name: "Daily Tips", url: "daily-tips" },
        { name: "Leader Board", url: "leader-board" },
      ],
    },
  ];

  const [isSticky, setIsSticky] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const unreadCount = useSelector(selectTotalUnreadCount);

  useEffect(() => {
    if (!profile) return;
    dispatch(fetchAllChatsSilent());
    const interval = setInterval(() => {
      dispatch(fetchAllChatsSilent());
    }, 2000);
    return () => clearInterval(interval);
  }, [dispatch, profile]);

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 8);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isPrivatePath = privet.some((privetPath) =>
    pathName.includes(privetPath)
  );
  const textColorClass = "text-[#074C77]";

  const handleNavClick = (e, item) => {
    const token = localStorage.getItem("token");
    if (!token) {
      e.preventDefault();
      toast("You must be logged in to access this page.", { icon: "🔒" });
      router.push("/login");
      return;
    }
    if (!profile?.profileCompleted) {
      e.preventDefault();
      toast("Please complete your profile setup first.", { icon: "ℹ️" });
      router.push("/profile");
    }
    if (item?.url === "chat") {
      dispatch(resetSelectedUser());
    }
  };

  const getNavStyles = (url) => {
    const isActive = pathName.startsWith(`/${url}`);
    const activeTextColor = isActive
      ? "text-[#074C77] font-bold"
      : textColorClass;
    const activeBgClass = isActive ? "bg-[#f0f8ff] rounded-md" : "";
    const underlineClass = isActive
      ? "opacity-100 bg-[#074C77]"
      : "opacity-0 group-hover:opacity-100 bg-black";
    return { activeTextColor, activeBgClass, underlineClass };
  };

  return (
    <div
      className={`w-full z-50 h-[75px] sticky top-0 ${
        isSticky ? "bg-white" : "bg-transparent"
      } ${pathName === "/dashboard" && "hidden"}`}
    >
      <div className="max-w-[1440px] mx-auto flex justify-between items-center px-5 py-4">
        {/* Logo */}
        <Link href={"/"}>
          <div className="flex items-center space-x-1">
            <Image
              src="https://res.cloudinary.com/dh20zdtys/image/upload/v1723709261/49f87c8af2a00c070b11e2b15349fa1c_uakips.png"
              width={50}
              height={50}
              alt="Logo"
              unoptimized
            />
            <h2
              className={`${textColorClass} font-bold text-[16px] sm:text-xl`}
            >
              Enlighten
            </h2>
          </div>
        </Link>

        {/* Desktop Nav */}
        {!isPrivatePath && !isPaymentVerifyPage && (
          <div className="hidden space-x-8 lg:flex">
            {navList.map((item) => {
              if (item.children) {
                return (
                  <div key={item.name} className="relative group">
                    <p
                      className={`${textColorClass} text-base font-semibold cursor-pointer`}
                    >
                      {item.name}
                    </p>
                    {/* FIXED DROPDOWN */}
                    <div className="absolute left-0 hidden bg-white rounded-lg shadow-lg top-full group-hover:block">
                      {item.children.map((child) => {
                        const { activeTextColor } = getNavStyles(child.url);
                        return (
                          <Link
                            key={child.name}
                            href={`/${child.url}`}
                            onClick={(e) => handleNavClick(e, child)}
                            className={`block w-56 px-4 py-2 ${activeTextColor} hover:bg-gray-100`}
                          >
                            {child.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              const { activeTextColor, underlineClass } = getNavStyles(
                item.url
              );
              return (
                <Link
                  href={`/${item.url}`}
                  key={item.name}
                  onClick={(e) => handleNavClick(e, item)}
                  className="group"
                >
                  <p
                    className={`${activeTextColor} text-base font-semibold flex items-center gap-1`}
                  >
                    {item.name}
                    {item.name === "Chat" && unreadCount > 0 && (
                      <span className="inline-block px-1 text-xs text-white bg-red-500 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </p>
                  <p className={`w-full h-[2px] ${underlineClass}`}></p>
                </Link>
              );
            })}
          </div>
        )}

        {/* Mobile Menu Button */}
        {!isPrivatePath && !isPaymentVerifyPage && (
          <div className="lg:hidden ms-auto">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="focus:outline-none"
            >
              <svg
                className={`w-6 h-6 ${textColorClass}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {menuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        )}

        {/* User Buttons */}
        {!isPaymentVerifyPage &&
          (status === "loading" ? (
            <div className="flex items-center ml-3 space-x-3">
              <div className="w-20 h-8 bg-gray-300 rounded-full" />
              <div className="w-20 h-8 bg-gray-300 rounded-full" />
            </div>
          ) : (
            <>
              {!profile ? (
                <div className="flex items-center ml-3 space-x-3">
                  {pathName !== "/login" && (
                    <Link href="/login" onClick={() => setMenuOpen(false)}>
                      <button className="text-[#074C77] border-[#074C77]">
                        {t("loginButton")}
                      </button>
                    </Link>
                  )}
                  {pathName !== "/sign-up" && (
                    <Link href="/sign-up" onClick={() => setMenuOpen(false)}>
                      <button className="hover:text-[#074C77] hover:bg-transparent text-base font-normal border-2 border-[#074C77] py-2 px-4 rounded-full bg-[#074C77] text-white">
                        {t("signupButton")}
                      </button>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="ml-3">
                  <UserMenu setMenuOpen={setMenuOpen} />
                </div>
              )}
            </>
          ))}
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && !isPrivatePath && (
        <div className="pb-4 lg:hidden">
          <div className="z-40 flex flex-col p-4 space-y-4 bg-white border border-gray-200 shadow-lg">
            {navList.map((item) => {
              if (item.children) {
                return (
                  <div key={item.name}>
                    <p className="font-semibold text-[#074C77]">{item.name}</p>
                    <div className="flex flex-col ml-4 space-y-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={`/${child.url}`}
                          onClick={(e) => {
                            handleNavClick(e, child);
                            setMenuOpen(false);
                          }}
                          className="text-sm text-gray-700 hover:text-[#074C77]"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }

              const { activeTextColor } = getNavStyles(item.url);
              return (
                <Link
                  href={`/${item.url}`}
                  key={item.name}
                  onClick={(e) => {
                    handleNavClick(e, item);
                    setMenuOpen(false);
                  }}
                  className={`${activeTextColor} text-base font-semibold`}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Navbar;
