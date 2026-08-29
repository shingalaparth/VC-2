VALID_STEPS = ["step_1", "step_2", "step_3", "step_4"]

steps = {
    "step_1" : {
        "zip_code": {
            "xpath": "//input[@id  = 'zip_code']",
            "action": "fill"
        },
        "county_choice_button": {
            "xpaths": [
                "//div[contains(., 'Which county are you in?')]/ancestor::form//button[normalize-space()='Continue']",
                "//div[contains(., 'Which county are you in?')]/ancestor::form//button[normalize-space()='Next']",
                "//div[contains(., 'county')]/ancestor::form//button[normalize-space()='Continue']",
                "//div[contains(., 'county')]/ancestor::form//button[normalize-space()='Next']",
                "//button[normalize-space()='Continue']",
                "//button[normalize-space()='Next']"
            ],
            "action": "click and wait"
        },
        "members_button": {
            "xpath": "//button[@data-layer  = 'plans_and_prices_form_submit']",
            "action": "click and wait"
        },
        "age": {
            "xpath": "//input[@name  = 'household.applicants[0].age']",
            "action": "fill"
        },
        "gender": {
            "xpath": "//button[text() = 'gender']",
            "action": "click"
        },
        "income_form_button": {
            "xpath": "//div[@class = 'col-sm-8 col-xs-12']/button[text() = 'Continue']",
            "action": "click and wait"
        },
        "income": {
            "xpath": "//input[@name ='household[householdIncome]']",
            "action": "fill"
        },
        "savings_form_button": {
            "xpath": "//div[@class = 'col-sm-8 col-xs-12']/button[text() = 'Continue']",
            "action": "click and wait"
        }        
    },
    "step_2" : {
        "renew_reason_form":{
            "xpath": "//div[@class = 'col-sm-8 col-xs-12']/button[text() = 'Continue']",
            "action": "click and wait"
        },
        "renew_reason":{
            "xpath": "//span[text() = 'Lost or losing health coverage']",
            "action": "click"
        },
        "prefered_providers_form": {
            "xpath": "//div[@class = 'col-xs-6 col-xs-offset-0']/button[text() = 'Continue']",
            "action": "click and wait"
        },
        "prefered_prescription_form": {
            "xpath": "//div[@class = 'col-xs-6 col-xs-offset-0']/button[@data-layer = 'skip_provider_search_btn']",
            "action": "click and wait"
        },
        "save_progress_form": {
            "xpath": "//div[@class = 'col-xs-6 col-xs-offset-0']/button[@data-layer = 'skip_prescription_search_btn']",
            "action": "click and wait"
        },
        "skip_email": {
            "xpath": "//a[text() = 'Skip for now']",
            "action": "click"
        },
        "metal_level": {
            "xpath": "//span[text() = 'Silver']",
            "action": "click"
        }
    },
    "step_3" : {
        "add_to_cart": {
            "xpath": "//div[@id='plan-card'][.//span[contains(., 'selected_plan')]]//button[normalize-space(.)='Add to cart']",
            "action": "click"
        },
        "start_application": {
            "xpath": "//button[text() = 'Start application']",
            "action": "click"
        },
        "agreement_1": {
            "xpath": "//span[@id = 'consentData']",
            "action": "click"
        },
        "agreement_2": {
            "xpath": "//span[@id = 'consentSep']",
            "action": "click"
        },
        "signature": {
            "xpath": "//input[@name = 'attestation']",
            "action": "fill"
        },
        "user_info_form": {
            "xpath": "//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "first_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[firstName]']",
            "action": "fill"
        },
        "middle_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[middleName]']",
            "action": "fill"
        },
        "last_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[lastName]']",
            "action": "fill"
        },
        "dob": {
            "xpath": "//input[@name = 'primaryManagedPerson[dateOfBirth]']",
            "action": "fill"
        },
        "gender_2": {
            "xpath": "//button[text() = 'gender']",
            "action": "click"
        },
        "ssn": {
            "xpath": "//input[@name = 'primaryManagedPerson[ssn]']",
            "action": "fill"
        },
        "address_info_form": {
            "xpath": "//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "street_add": {
            "xpath": "//input[@name = 'streetAddress']",
            "action": "fill"
        },
        "city": {
            "xpath": "//input[@name = 'city']",
            "action": "fill"
        },
        "contact_info_form": {
            "xpath": "//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "address_check_continue":{
            "xpath": "//div/button[text() = 'Continue']",
            "action": "click and wait"
        },
        "email": {
            "xpath": "//input[@id = 'email_input']",
            "action": "fill"
        },
        "phone": {
            "xpath": "//input[@name = 'phoneNumber']",
            "action": "fill"
        },
        "contact_instructions": {
            "xpath": "//span[text() = 'Send me paper notices in the mail']",
            "action": "click"
        },
        "verification_questions_form": {
            "xpath": "//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "post_verification_forms": {
            "xpath": "//button[@id = 'page-nav-on next-btn']",
            "action": "click and wait"
        },
        "spouse_action_1":{
            "subject": "spouse",
            "xpath": "add_spouse"
        },
        "post_dependant_addition":{
            "xpath": "//button[@id = 'page-nav-on next-btn']",
            "action": "click and wait"
        },
        "tobaco_usage": {
            "xpath": "//input[@name = 'managedPeople[0][usestobacco]'][@value='false']",
            "action": "click"
        },
        "skip_race": {
            "xpath": "//input[@name = 'managedPeople[0][skiprace]']",
            "action": "click"
        },
        "skip_form_1": {
            "xpath": "//form//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "skip_form_2": {
            "xpath": "//form//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "losing_coverage_action": {
            "xpath": "//span[@id = 'managedPeople[0][seprLosingCoverage]']",
            "action": "click"
        },
        "coverage_loss": {
            "xpath": "//span[@id='changesInLast60Days[seprLostCoverage]']",
            "action": "click"
        },
        "skip_form_3": {
            "xpath": "//form//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "skip_form_4": {
            "xpath": "//form//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "finalize_agree_1": {
            "xpath": "//button[@aria-label = 'Agree']",
            "action": "click"
        },
        "finalize_agree_2": {
            "xpath": "//button[@aria-label = 'Agree']",
            "action": "click"
        },
        "signature_1": {
            "xpath": "//input[@name = 'attestation']",
            "action": "fill"
        },
        "skip_form_5": {
            "xpath": "//form//button[text() = 'Continue']",
            "action": "click and wait"
        },
        "download_eligibility_letter": {
            "xpath": "//button[text() = 'Download Eligibility Letter']",
            "action": "click"
        },
        "review_eligibility": {
            "xpath": "//button[text() = 'Review Plan']",
            "action": "click"
        },
        "plan_enroll": {
            "xpath": "//button[text() = 'Enroll in this plan.']",
            "action": "click"
        }
    },
    "step_4" : {
        "plan_selection_checkbox": {
            "xpath": "//mat-checkbox[contains(@id, 'planCard-')]",
            "action": "click"
        }
    }
}
aetna_card_payment_xpaths = {
    "plan_selection_checkbox": {
        "xpath": "//mat-checkbox[contains(@id, 'planCard-')]",
        "action": "click"
    },
    "payment_type": {
        "xpath": "//mat-select[@id='selectPaymentType']",
        "action": "fill"
    },
    "cardholder_name": {
        "xpath": "//input[@id='cardHolderName']",
        "action": "fill"
    },
    "card_number": {
        "xpath": "//input[@id='cardNumber']",
        "action": "fill"
    },
    "expiration_date": {
        "xpath": "//input[@id='expirationDate']",
        "action": "fill"
    },
    "cvv": {
        "xpath": "//input[@id='cardCvcNumber']",
        "action": "fill"
    },
    "billing_street1": {
        "xpath": "//input[@id='street1']",
        "action": "fill"
    },
    "billing_street2": {
        "xpath": "//input[@id='street2']",
        "action": "fill"
    },
    "billing_city": {
        "xpath": "//input[@id='city']",
        "action": "fill"
    },
    "billing_state": {
        "xpath": "//mat-select[@id='mat-select-2']",
        "action": "fill"
    },
    "billing_zipcode": {
        "xpath": "//input[@id='zipCode']",
        "action": "fill"
    },
    "email": {
        "xpath": "//input[@id='email']",
        "action": "fill"
    },
    "confirmation_checkbox": {
        "xpath": "//mat-checkbox[@id='mat-checkbox-2']",
        "action": "click"
    },
    "submit_payment_button": {
        "xpath": "//button[@id='addPayment']",
        "action": "click"
    }
}
avmed_card_payment_xpaths = {
        "payment_type": {
            "xpath": "//span[@id='imageDisplay_PaymentMode']",
            "action": "fill"
        },
        "card_number": {
            "xpath": "//input[@id='PaymentProfile_CreditCardNumber']",
            "action": "fill"
        },
        "cvv": {
            "xpath": "//input[@id='PaymentProfile_CVVNo']",
            "action": "fill"
        },
        "expiration_month": {
            "xpath": "//select[@id='PaymentProfile_ExpirationMonth']",
            "action": "fill"
        },
        "expiration_year": {
            "xpath": "//select[@id='PaymentProfile_CardExpYear']",
            "action": "fill"
        },
        "submit_payment_button": {
            "xpath": "//button[@id='addPayment']",
            "action": "click"
        }
}
anthem_card_payment_xpaths = {
    "payment_type": {
        "xpath": "//input[@id='ccPaymentMethod']",
        "action": "click"
    },
    "payment_type": {
        "xpath": "//input[@id='accountTypeCCVisa']",
        "action": "click"
    },
    "card_number": {
        "xpath": "//input[@id='cardNumber']",
        "action": "fill"
    },
    "cardholder_name": {
        "xpath": "//input[@id='cardName']",
        "action": "fill"
    },    
    "expiration_date": {
        "xpath": "//input[@id='expiryDate']",
        "action": "fill"
    },
    "billing_street1": {
        "xpath": "//input[@id='address1']",
        "action": "fill"
    },
    "billing_street2": {
        "xpath": "//input[@id='address2']",
        "action": "fill"
    },
    "billing_city": {
        "xpath": "//input[@id='city']",
        "action": "fill"
    },
    "billing_state": {
        "xpath": "//input[@id='state']",
        "action": "fill"
    },
    "billing_zipcode": {
        "xpath": "//input[@id='zipCode']",
        "action": "fill"
    },
    "confirmation_checkbox": {
        "xpath": "//input[text() = 'Yes']",
        "action": "click"
    },
    "submit_payment_button": {
        "xpath": "//button[text() = 'Submit']",
        "action": "click"
    }
}

carrier_payment_mapping = {
    'Aetna CVS Health': aetna_card_payment_xpaths,
    'AvMed, Inc.': avmed_card_payment_xpaths,
    'Anthem BCBS': anthem_card_payment_xpaths
}

post_payment_success = {
    "xpath": "//div[contains(@class, 'modal')]//h2[contains(text(), 'Payment Successful')]"
}
savings = {
            "xpath": "//span[@class = '_avenirBold50And60_1313f_352']/var"
        }
plan_filtering_xpaths = {
            "count_xpath": "//div[@class='_avenir16_1313f_448 _charcoal_chykf_65']",
            "carrier_name_xpath": "//div[@class = 'col-xs-2']/img",
            "plan_name_xpath": "//div[@class = '_avenir14_1313f_521 _flexRow_wndsr_14691']/a/span",
            "premium_xpath": "//div[@class='_textCenter_1313f_630 row']/div/span/span/span"
        }

dependant_xpaths = {
    "add_spouse":{
        "add_spouse": {
            "xpath": "//button[text() = '+ Add spouse']",
            "action": "click"
        },
        "first_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[firstName]']",
            "action": "fill"
        },
        "middle_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[middleName]']",
            "action": "fill"
        },
        "last_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[lastName]']",
            "action": "fill"
        },
        "dob": {
            "xpath": "//input[@name = 'primaryManagedPerson[dateOfBirth]']",
            "action": "fill"
        },
        "gender_2": {
            "xpath": "//button[text() = 'gender']",
            "action": "click"
        },
        "save_person": {
            "xpath": "//button[text() = 'Save person']",
            "action": "click"
        }
    },
    "add_dependant":{
        "add_dependant": {
            "xpath": "//button[text() = '+ Add another person']",
            "action": "click"
        },
        "first_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[firstName]']",
            "action": "fill"
        },
        "middle_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[middleName]']",
            "action": "fill"
        },
        "last_name": {
            "xpath": "//input[@name = 'primaryManagedPerson[lastName]']",
            "action": "fill"
        },
        "dob": {
            "xpath": "//input[@name = 'primaryManagedPerson[dateOfBirth]']",
            "action": "fill"
        },
        "gender_2": {
            "xpath": "//button[text() = 'gender']",
            "action": "click"
        },
        "relationship": {
            "xpath": "//input[@id='relation']",
            "action": "fill"
        },
        "save_person": {
            "xpath": "//button[text() = 'Save person']",
            "action": "click"
        }
    }

}

cookie_dialogue = {
    "xpaths": [
        "//button[normalize-space()='Deny Non-Essential']",
        "//button[normalize-space()='Reject All']",
        "//button[normalize-space()='Reject all']",
        "//button[normalize-space()='Deny']",
        "//button[normalize-space()='Decline']",
        "//button[normalize-space()='No, thanks']",
        "//button[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'),'reject')]",
        "//button[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'),'deny')]"
    ],
    "optional": True
}

NEGETIVES_RESPONSES = ["n", "no"]

RESPONSE_MESSAGES = {
    "TECHINICAL_REASON" :"Please tell user that the process was stopped due to some technical issues. Please try again later.",
    "PROCESS_STOPPED_BY_USER": "Please tell the user that the process has been stopped at their request.",
    "NO_PLANS_AVAILABLE": "Please let the user know that the process was stopped due to non-availability of plans as per their criteria.",
    "WRONG_ANSWERS": "Please tell the user that the process was stopped due to timeout or wrong answers.",
    "VERIFICATION_SUCCESS": (
        "Let the user know that the verification process was successful. "
        "Ask the user for the following card details: "
        "Whether they want to pay with a Credit or Debit card. Always ask 4 digits at a time for card number. Cardholder Name, Card Type, Card Number, Card Expiry Month, "
        "Card Expiry Year, CVV, Billing Street Address (Street 1 & Street 2), Billing City, Billing State, Billing Zip Code, "
        "and finally, ask them if they give their consent to make a payment of the first premium towards their first premium to finish the enrollment process."
    ),
    "ESTIMATED_SAVINGS": (
        "Please tell the user that their estimated savings will be around {savings}. "
        "then start by asking these two questions one by one"
        "First ask ask user if they have a preferred provider hospital or doctor."
        "Second ask user if they have any preferred prescription."
        "After above are answered, collection below user information one by one"
        "Ask these 7 information from user one by one (these are required):  1. Email  (ask email in parts e.g. before and after the @). 2. Phone number (ask phone number in parts). 3. Street Address. 4. City. 5. State. 6. Zip code. 7. SSN (ask in parts) (All these information are required. Ask these one by one)"
         
    ),
    "AVAILABLE_PLANS": "{plans}. Please tell the user we have these {count} plans to offer. Briefly explain the important information of each plan first. Mention these plans in simple words and premium as well. Each plan has a number, user must select which plan number they want to go with. Once user selected the plan, lastly confirm user with Yes/No before moving to next step. Tell user we cannot go back this step, else we have to start over again and user have to disconnect and call again later. Tell in short and friendly way.",
    "VERIFICATION_QUESTIONS": "Please ask the user the following verification questions. Ask each question one by one. User must answer all questions. Ask question one by one so that user can answer accordingly. Ask question more easy and humanly way, not literally There are always 5 questions. Once all questions ask, confirm user Yes/No to submit asnwers. Only when all 5 questions are answered by user, we move to next part.\n{questions}",
    "PAYMENT_SUCCESS": "Let the user know that payment was successful and that they have been enrolled in \"{selected_plan}\" plan."
}

LOG_MESSAGES = {
    "SESSION_CREATED": "Session created and WebDriver started.",
    "SESSION_UPDATED": "Session data updated. Running automation.",
    "WAITING_VERIFICATION": "Waiting for verification questions.",
    "RUNNING_PAYMENT": "Running final automation and payment."
}
