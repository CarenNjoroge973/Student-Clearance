import {
  DiscIcon, HousePlus, LogOut, Menu, Search,  ShoppingCart, UserCog,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { Button } from "../ui/button";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { useDispatch, useSelector } from "react-redux";
import { clearanceHeaderItems } from "@/config";

import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "../ui/label";
import { signOut } from "@/Store/authSlice";
import { toast } from "sonner";
import { getStudentsById } from "@/Store/student";
function MenuItems() {
  const { user } = useSelector((state) => state.auth);
  const localhost = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams("");
  const { student } = useSelector((state) => state.clearanceProcess);
  useEffect(() => {
    if (user?.userId) {
      dispatch(getStudentsById(user.userId)); 
    }
  }, [dispatch, user?.userId]);
  return (
    <nav className="flex flex-col mb-3 lg:items-center lg:flex-row gap-6">
      {clearanceHeaderItems.map((menuItem) => (
        <Label
          onClick={() => navigate(menuItem.path)}
          key={menuItem.id}
          className="text-2xl font-2xl px-10 cursor-pointer"
        >
          {menuItem.label}
        </Label>
      ))}
    </nav>
  );
}
function HeaderRightContent() {
  const [openUserAccountSheet, setOpenUserAccountSheet] = useState(false);
  const [openUserEditAccountSheet, setOpenUserEditAccountSheet] = useState(false)
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
 
  function handleLogout() {
    dispatch(signOut());
  }

  return (
    <div className="flex lg:items-center lg:flex-row flex-col gap-4">
      <Sheet
      >
      </Sheet>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Avatar className="bg-black">
            <AvatarFallback className="bg-black text-white font-extrabold justify-items-center ">
           
              {user ? user?.email.substring(0, 2).toUpperCase() : "GU"}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" className="w-55">
          <DropdownMenuLabel> Logged in as {user?.email} </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate("/clearance/account")}>
            <UserCog className="mr-2 w-6 h-6" /> Account
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 w-6 h-6" /> Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
function ClearanceHeader() {

  return (
    <header className="sticky top-0  w-full border-b bg-background">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <Link to={"/clearance/home"} className="flex gap-3 items-center ">
          <HousePlus className="h-6 w-6" />
          <span className="font-bold">Student Clearance App </span>
        </Link>
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" className="lg:hidden" variant="outlined">
              <Menu className="w-6 h-6" />
              <span className="sr-only">Togglle Header menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-full max-w-xs">
            <MenuItems />
            <HeaderRightContent />
          </SheetContent>
        </Sheet>
        <div className="hidden lg:block">
          <MenuItems />
        </div>
        <div className="hidden lg:block">
          <HeaderRightContent />
        </div>
      </div>
    </header>
  );
}

export default ClearanceHeader;
