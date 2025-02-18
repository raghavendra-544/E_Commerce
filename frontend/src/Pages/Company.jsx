import '../Pages/CSS/Company.css'

const Company = () => {
    return (
      <div>
       <center> <h1 className="text-2xl font-bold">Company</h1></center>
        <p>This section provides insights into FashionMart as a brand, its mission, and its operations.</p>
        <ul className="list-disc pl-6">
          <li><strong>About Us:</strong> Learn about FashionMart's history, values, and commitment to fashion.</li>
          <li><strong>Our Mission:</strong> Delivering stylish and high-quality fashion at affordable prices.</li>
          <li><strong>Sustainability:</strong> Our efforts toward ethical sourcing, eco-friendly fabrics, and fair labor practices.</li>
          <li><strong>Careers:</strong> Join our team! Explore job openings and internship opportunities.</li>
          <li><strong>Press & Media:</strong> Latest news, media mentions, and press releases.</li>
          <li><strong>Investor Relations:</strong> Financial reports, company performance, and investment opportunities.</li>
        </ul>
      </div>
    );
  };
  
  export default Company;
  