// Enquiry Form Page Script

document.addEventListener('DOMContentLoaded', function() {
    const enquiryForm = document.getElementById('enquiryForm');
    
    if (enquiryForm) {
        enquiryForm.addEventListener('submit', handleEnquirySubmit);
    }
});

async function handleEnquirySubmit(e) {
    e.preventDefault();
    
    const customerName = document.getElementById('customerName').value.trim();
    const mobileNumber = document.getElementById('mobileNumber').value.trim();
    const email = document.getElementById('email').value.trim();
    const enquirySource = document.getElementById('enquirySource').value;
    const productService = document.getElementById('productService').value.trim();
    const notes = document.getElementById('notes').value.trim();
    
    // Validation
    if (!customerName) {
        showToast('Customer name is required', 'error');
        return;
    }
    
    if (!validateMobileNumber(mobileNumber)) {
        showToast('Please enter a valid 10-digit mobile number', 'error');
        return;
    }
    
    if (email && !validateEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    if (!productService) {
        showToast('Product/Service is required', 'error');
        return;
    }
    
    const enquiryData = {
        customer_name: customerName,
        mobile_number: mobileNumber,
        email: email || null,
        enquiry_source: enquirySource,
        product_service: productService,
        notes: notes || null,
    };
    
    try {
        const result = await api.createEnquiry(enquiryData);
        
        if (result.success) {
            document.getElementById('successMessage').style.display = 'block';
            document.getElementById('errorMessage').style.display = 'none';
            document.getElementById('enquiryForm').reset();
            
            // Hide success message after 5 seconds
            setTimeout(() => {
                document.getElementById('successMessage').style.display = 'none';
            }, 5000);
            
            showToast('Enquiry submitted successfully!', 'success');
        } else {
            document.getElementById('errorMessage').textContent = result.error || 'Failed to submit enquiry';
            document.getElementById('errorMessage').style.display = 'block';
            document.getElementById('successMessage').style.display = 'none';
            showToast(result.error || 'Failed to submit enquiry', 'error');
        }
    } catch (error) {
        console.error('Enquiry submission error:', error);
        document.getElementById('errorMessage').textContent = 'An error occurred while submitting the enquiry';
        document.getElementById('errorMessage').style.display = 'block';
        showToast('An error occurred', 'error');
    }
}
