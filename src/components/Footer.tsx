import Link from 'next/link';
import { getPermalink as L } from '@/lib/permalinks';

// Faithful port of resources/views/elements/footer.blade.php
export default function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="row">
          <div className="col-lg-2 col-md-6 col-sm-12 ft-cnt mb-4 mb-md-0  col-xl-2 ft-logo">
            <img src="/design/images/footer-logo.png" className="img-fluid" alt="footer logo" />
          </div>
          <div className="col-lg-3 col-md-6 col-sm-6 ml-auto col-xl-3 mob-center">
            <h3>Opening Time</h3>
            <table className="table">
              <tbody>
                <tr><td>Monday </td><td>08:30am - 5:00pm</td></tr>
                <tr><td>Tuesday </td><td>08:30am - 5:00pm</td></tr>
                <tr><td>Wednesday </td><td>08:30am - 5:00pm</td></tr>
                <tr><td>Thursday </td><td>10:15am - 7:00pm</td></tr>
                <tr><td>Friday </td><td>08:30am - 3:00pm</td></tr>
                <tr><td>Saturday </td><td>Closed</td></tr>
                <tr><td>Sunday </td><td>Closed</td></tr>
              </tbody>
            </table>
          </div>
          <div className="col-lg-2 col-md-4 col-sm-6 col-6 ml-auto col-xl-2 mob-center">
            <h3>Quick Links</h3>
            <ul className="ft-ul">
              <li><Link href="/">Home</Link></li>
              <li><a href={L('20')}>Free Virtual Consultation</a></li>
              <li><a href={L('3')}>Dentist Referral</a></li>
              <li><a href={L('11')}>Patient Testimonials</a></li>
              <li><a href={L('18')}>Team</a></li>
              <li><a href={L('2')}>Contact</a></li>
              <li><a href={L('72')}>Blog</a></li>
            </ul>
          </div>
          <div className="col-lg-2 col-md-4 col-sm-6 col-6 mt-md-0 col-xl-2 mob-center">
            <h3>Treatments</h3>
            <ul className="ft-ul">
              <li><a href={L('4')}>Braces</a></li>
              <li><a href={L('16')}>Retainers</a></li>
              <li><a href={L('17')}>Removable Braces </a></li>
              <li><a href={L('53')}>Mouth Guard</a></li>
              <li><a href={L('34')}>Dental Hygienist</a></li>
              <li><a href={L('63')}>Teeth Whitening</a></li>
              <li><a href={L('56')}>Jaw Surgery</a></li>
              <li><a href="https://lead.tabeo.co.uk/kingston-orthodontics/finance" target="_blank" rel="noopener"> Finance</a></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-4 col-sm-6 mt-md-0 col-xl-2 mob-center">
            <h3>Get In Touch</h3>
            <ul className="ft-ul footer-info-list">
              <li>
                <i className="fa fa-map-marker"></i> Kingston Orthodontics
                139 Richmond Road
                Kingston upon Thames
                KT2 5BZ
              </li>
              <li><i className="fa fa-phone"></i> <a href="tel:02030022501"> 0203 002 2501</a></li>
              <li><i className="fa fa-envelope"></i> <a href="mailto:info@kingstonortho.co.uk"> info@kingstonortho.co.uk</a></li>
            </ul>
          </div>
          <div className="col-md-12 ">
            <div className="footer-copy">
              <div className="row">
                <div className="col-lg-4">
                  <p>
                    Kingston Orthodontics Ltd trading as Kingston Orthodontics
                    Company Number 11281734<br />
                    <a href="#">© 2024 Kingston Orthodontics Ltd</a>
                  </p>
                </div>
                <div className="col-lg-6 text-center">
                  <ul className="list-unstyled list-inline text-center footer-menu">
                    <li className="list-inline-item"><a href={L('9')}>Disclaimer </a></li>
                    <li className="list-inline-item"><a href={L('8')}>CQC Privacy Notice</a></li>
                    <li className="list-inline-item"><a href={L('21')}>Privacy Policy</a></li>
                  </ul>
                </div>
                <div className="col-lg-2">
                  <ul className="list-unstyled list-inline text-right footer-social">
                    <li className="list-inline-item"><a href="https://www.facebook.com/KingstonOrtho" target="_blank" rel="noopener"><i className="fa fa-facebook"></i></a></li>
                    <li className="list-inline-item"><a href="https://www.instagram.com/kingston_orthodontics/" target="_blank" rel="noopener"><i className="fa fa-instagram"></i></a></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
