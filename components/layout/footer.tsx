import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">CDRRMO</h3>
            <p className="text-sm text-gray-600">
              City Disaster Risk Reduction and Management Office Volunteer Portal
            </p>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-4">For Volunteers</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/register" className="hover:text-blue-600">
                  Register
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-blue-600">
                  Browse Events
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-blue-600">
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/donate" className="hover:text-blue-600">
                  Donate
                </Link>
              </li>
              <li>
                <a href="mailto:cdrrmo@city.gov.ph" className="hover:text-blue-600">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>City Hall Complex</li>
              <li>Email: cdrrmo@city.gov.ph</li>
              <li>Hotline: (02) 123-4567</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-center text-sm text-gray-600">
            © {new Date().getFullYear()} CDRRMO Volunteer Portal. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}










