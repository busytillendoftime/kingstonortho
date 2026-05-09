import Link from 'next/link';
import { getPermalink as L } from '@/lib/permalinks';

// Faithful port of resources/views/elements/header.blade.php
// Menu structure is intentionally kept identical to the original.

export default function Header() {
  return (
    <>
      <div className="mobile-header">
        <a href="#" data-toggle="modal" data-target="#bookingModal" data-backdrop="static" data-keyboard="false">
          Book a Free Virtual Appointment
        </a>
        <a href="tel:02030022501" className="tap-call-btn">Tap to Call</a>
      </div>

      <header className="main-header">
        <nav className="navbar navbar-expand-lg ">
          <div className="container-fluid">
            <Link href="/" className="logo mobile-logo">
              <img src="/design/images/KOLogo-Gold-k.png" alt="" className="img-fluid" />
            </Link>
            <ul className="navbar-nav mr-auto slimmenu justify-content-center ml-auto slimmenu">
              <li className="nav-item active">
                <Link className="nav-link" href="/"> Home</Link>
              </li>
              <li className="nav-item">
                <a className="nav-link" href={L('23')}>About Us</a>
                <ul>
                  <li><a href={L('18')}>Team</a></li>
                  <li><a href={L('3')}>Dentist Referral</a></li>
                  <li><a href={L('70')}>Gallery</a></li>
                  <li><a href={L('11')}>Testimonials</a></li>
                  <li><a href={L('12')}>Faq</a></li>
                </ul>
              </li>
              <li className="nav-item">
                <a className="nav-link" href={L('4')}>Braces Treatments</a>
                <ul>
                  <li>
                    <a href={L('24')}>Adult Orthodontics</a>
                    <ul>
                      <li>
                        <a href={L('17')}>Removable Braces</a>
                        <ul>
                          <li><a href={L('48')}>Invisalign</a></li>
                          <li><a href={L('47')}>Invisalign express / i7</a></li>
                          <li><a href={L('49')}>Invisalign Lite</a></li>
                          <li><a href={L('44')}>Invisalign Comprehensive</a></li>
                          <li><a href={L('50')}>Invisalign Moderate</a></li>
                        </ul>
                      </li>
                      <li>
                        <a href={L('35')}>Fixed Braces</a>
                        <ul>
                          <li><a href={L('52')}>Metal Braces</a></li>
                          <li><a href={L('27')}>Ceramic Braces</a></li>
                          <li><a href={L('41')}>Incognito Braces</a></li>
                          <li><a href={L('42')}>Incognito lite</a></li>
                          <li><a href={L('51')}>Lingual Braces</a></li>
                          <li><a href={L('67')}>WIN lingual braces</a></li>
                          <li><a href={L('32')}>Damon Braces</a></li>
                          <li><a href={L('40')}>Iconix braces</a></li>
                          <li><a href={L('25')}>Adults Braces</a></li>
                        </ul>
                      </li>
                      <li>
                        <a href={L('16')}>Retainers</a>
                        <ul>
                          <li><a href={L('36')}>Fix retainers</a></li>
                          <li><a href={L('58')}>Removable retainers</a></li>
                          <li><a href={L('66')}>Vivera retainers</a></li>
                          <li><a href={L('60')}>Orthodontic Retainers</a></li>
                        </ul>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <a href={L('55')}>Childeren Orthodontics</a>
                    <ul>
                      <li>
                        <a href={L('17')}>Removable Braces </a>
                        <ul>
                          <li><a href={L('38')}>Functional Braces </a></li>
                          <li><a href={L('45')}>Invisalign First</a></li>
                          <li><a href={L('43')}>Interceptive Treatment</a></li>
                          <li><a href={L('46')}>Invisalign for Teens</a></li>
                        </ul>
                      </li>
                      <li>
                        <a href={L('33')}>Fixed Braces </a>
                        <ul>
                          <li><a href={L('52')}>Traditional Metal Braces</a></li>
                          <li><a href={L('26')}>Ceramic Braces </a></li>
                          <li><a href={L('28')}>Coloured Elastics </a></li>
                        </ul>
                      </li>
                      <li><a href={L('59')}>Retainers for children</a></li>
                    </ul>
                  </li>
                  <li><a href={L('10')}>Emergencies</a></li>
                </ul>
              </li>
              <li className="nav-item">
                <a className="nav-link" href={L('0')}>Surgical</a>
                <ul>
                  <li><a href={L('56')}>Jaw Surgery / orthognathic surgery</a></li>
                  <li><a href={L('68')}>Removal of impacted teeth</a></li>
                  <li><a href={L('39')}>Gold chain placement for impacted teeth</a></li>
                  <li><a href={L('37')}>Frenectomies</a></li>
                  <li><a href={L('64')}>TMJ Dysfunction</a></li>
                </ul>
              </li>
              <li className="nav-item">
                <a className="nav-link" href={L('0')}>Dentistry</a>
                <ul>
                  <li><a href={L('34')}>Dental hygiene</a></li>
                  <li><a href={L('53')}>Mouthguard</a></li>
                  <li><a href={L('69')}>Teeth Straightening</a></li>
                  <li><a href={L('63')}>Teeth Whitening</a></li>
                  <li><a href={L('22')}>6 Month Smile</a></li>
                </ul>
              </li>
              <li className="nav-item">
                <a className="nav-link" href={L('0')}>Condition</a>
                <ul>
                  <li><a href={L('62')}>Teeth Grinding</a></li>
                  <li><a href={L('29')}>Crooked Teeth</a></li>
                  <li><a href={L('31')}>Crowded Teeth</a></li>
                  <li><a href={L('61')}>Spacing & Gaps</a></li>
                  <li><a href={L('65')}>Underbite</a></li>
                  <li><a href={L('30')}>Crossbite</a></li>
                  <li><a href={L('54')}>Openbite</a></li>
                  <li><a href={L('57')}>Overbite</a></li>
                </ul>
              </li>
              <li className="nav-item">
                <a className="nav-link" href={L('20')}>Free Virtual Consultation</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="https://lead.tabeo.co.uk/kingston-orthodontics/finance" target="_blank" rel="noopener">Finance</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href={L('2')}>Contact Us</a>
              </li>
            </ul>

            <div className="top_call">
              <a href="tel:02030022501" className="header-call">
                <img src="/design/images/call-icon.png" className="img-fluid" alt="call icon" /> 0203 002 2501
              </a>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
