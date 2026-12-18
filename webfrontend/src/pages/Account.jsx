import {Link as AeliteAccountLink} from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import DeliveryBook from "../components/DeliveryBook";
function Account() {
  const { user } = useAuth();

  return (
    <main className="bg-[#f8f7f4] min-h-screen">
      <section className="px-5 md:px-10 py-16 md:py-24">

        <div className="max-w-5xl mx-auto">

          <div className="mb-14">
            <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-4">
              Your Account
            </p>

            <h1 className="text-4xl md:text-5xl font-light tracking-tight">
              Welcome, {user?.name}
            </h1>
          </div>

          <DeliveryBook key={user?._id||user?.id||user?.mobile||user?.email} user={user}/>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <div className="border border-black/10 p-8">
              <p className="text-[10px] tracking-[0.2em] uppercase text-black/40 mb-4">
                Personal Information
              </p>

              <h2 className="text-lg mb-2">
                {user?.name}
              </h2>

              <p className="text-sm text-black/50 mb-1">
                {user?.email}
              </p>

              <p className="text-sm text-black/50">
                {user?.phone}
              </p>
            </div>

            <div className="relative border border-black/10 hover:border-black/50 transition-colors">
              <AeliteAccountLink to="/orders" className="block h-full p-8 pb-16 focus-visible:outline-2">
                <p className="text-[10px] tracking-[0.2em] uppercase text-black/50 mb-4">Orders</p>
                <h2 className="text-lg mb-3 flex justify-between">My Orders <span aria-hidden="true">→</span></h2>
                <p className="text-sm text-black/60">View your orders and track deliveries</p>
              </AeliteAccountLink>
              
            </div>

            <div className="border border-black/10 p-8">
              <p className="text-[10px] tracking-[0.2em] uppercase text-black/40 mb-4">
                Account Type
              </p>

              <h2 className="text-lg capitalize">
                {user?.role}
              </h2>

              <p className="text-sm text-black/50 mt-2">
                AELITE customer account
              </p>
            </div>

          </div>

        </div>

      </section>
    </main>
  );
}

export default Account;