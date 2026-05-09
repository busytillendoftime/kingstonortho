<footer>
  <div class="container">
    <div class="row">
      <div class="col-lg-2 col-md-6 col-sm-12 ft-cnt mb-4 mb-md-0  col-xl-2 ft-logo">
        <img src="images/footer-logo.png" class="img-fluid">
      </div>
      <div class="col-lg-3 col-md-6 col-sm-6 ml-auto col-xl-3 mob-center">
        <h3>Opening Time</h3>
        <table class="table">
         <tbody><tr>
           <td>Monday </td>
           <td>08:30am - 5:00pm</td>
         </tr>
         <tr>
           <td>Tuesday </td>
           <td>08:30am - 5:00pm</td>
         </tr>
         <tr>
           <td>Wednesday </td>
           <td>08:30am - 5:00pm</td>
         </tr>
         <tr>
           <td>Thursday </td>
           <td>10:15am - 7:00pm</td>
         </tr>
         <tr>
           <td>Friday </td>
           <td>08:30am - 3:00pm</td>
         </tr>
         <tr>
           <td>Saturday </td>
           <td>Closed</td>
         </tr>
         <tr>
           <td>Sunday </td>
           <td>Closed</td>
         </tr>
       </tbody></table>
     </div>
     <div class="col-lg-2 col-md-4 col-sm-6 col-6 ml-auto col-xl-2 mob-center">
      <h3>Quick Links</h3>
      <ul class="ft-ul">
        <li><a href="#">Home</a></li>
        <li><a href="#">Free</a></li>
        <li><a href="#"> Consultation</a></li>
        <li><a href="#"> Dentist Referral</a></li>
        <li><a href="#"> Patient Testimonials</a></li>
        <li><a href="#"> Treatments</a></li>
        <li><a href="#"> Team</a></li>
        <li><a href="#"> Patient Zone</a></li>
        <li><a href="#"> Contact</a></li>
      </ul>
    </div>
    <div class="col-lg-2 col-md-4 col-sm-6 col-6 mt-md-0 col-xl-2 mob-center">
      <h3>Treatments</h3>
      <ul class="ft-ul">
        <li><a href="#">Braces</a></li>
        <li><a href="#"> Retainers</a></li>
        <li><a href="#"> Removable Braces </a></li>
        <li><a href="#">Mouth Guards </a></li>
        <li><a href="#">Dental Hygienist</a></li>
        <li><a href="#"> Teeth Whitening</a></li>
        <li><a href="#"> Jaw Surgery</a></li>
        <li><a href="#"> Finance</a></li>
      </ul>
    </div>
    <div class="col-lg-3 col-md-4 col-sm-6 mt-md-0 col-xl-2 mob-center">
      <h3>Get In Touch</h3>
      <ul class="ft-ul footer-info-list">
        <li> <i class="fa fa-map-marker"></i> Kingston Orthodontics
          139 Richmond Road
          Kingston upon Thames
        KT2 5BZ</li>
        <li> <i class="fa fa-phone"></i> <a href="tel:02030022501"> 0203 002 2501</a></li>
        <li> <i class="fa fa-envelope"></i> <a href="mailto:info@kingstonortho.co.uk"> info@kingstonortho.co.uk</a></li>
      </ul>
    </div>
    <div class="col-md-12 ">
      <div class="footer-copy">
        <div class="row">
          <div class="col-lg-4">
            <p>Kingston Orthodontics Ltd trading as Kingston Orthodontics
              Company Number 11281734<br><a href="#">© 2023 Kingston Orthodontics Ltd</a> </p>
            </div>
            <div class="col-lg-6 text-center">
             <ul class="list-unstyled list-inline text-center footer-menu">
               <li class="list-inline-item"><a href="#">Disclaimer </a> </li>
               <li class="list-inline-item"><a href="#">CQC Privacy Notice</a> </li>
               <li class="list-inline-item"><a href="#">Privacy Policy</a> </li>
             </ul>
           </div>
           <div class="col-lg-2">
             <ul class="list-unstyled list-inline text-right footer-social">
               <li class="list-inline-item"><a href="#"><i class="fa fa-facebook"></i> </a> </li>
               <li class="list-inline-item"><a href="#"><i class="fa fa-instagram"></i> </a> </li>
             </ul>
           </div>
         </div>
       </div>
     </div>
   </div>
 </div>

</footer>


<script src="js/jquery-3.5.1.min.js"></script>
<script src="js/popper.min.js"></script>
<script src="js/bootstrap.min.js"></script>
<script src="js/jquery.slimmenu.js"></script>
<script src="js/wow.min.js"></script>

<script>
  $('.slimmenu').slimmenu(
  {
    resizeWidth: '991',
    collapserTitle: '',
    animSpeed:'medium',
    indentChildren: true,
    childrenIndenter: '&raquo;'
  }); 
  
</script>
<script> new WOW().init(); </script>

<script>
  $(document).ready(function(){

//Check to see if the window is top if not then display button
    $(window).scroll(function(){
      if ($(this).scrollTop() > 100) {
        $('.scrollToTop').fadeIn();
      } else {
        $('.scrollToTop').fadeOut();
      }
    });

//Click event to scroll to top
    $('.scrollToTop').click(function(){
      $('html, body').animate({scrollTop : 0},800);
      return false;
    });

  });
</script>


<script type="text/javascript">
  $(window).scroll(function() {    
    var scroll = $(window).scrollTop();

    if (scroll >= 200) {
      $(".header-mobile").addClass("stick");
    } else {
      $(".header-mobile").removeClass("stick");
    }
  });

</script>

</body>
</html>