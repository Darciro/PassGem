document.addEventListener(
  "DOMContentLoaded",
  function () {
    /**
     * Init needed variables
     *
     * @return    void
     * @author    Ricardo Carvalho
     */
    var generatePassword = document.getElementById("generatePassword");
    var passwordInput = document.getElementById("thePassword");
    var copyPasswordBtn = document.getElementById("copyPassword");
    var confirmationText = document.getElementById("confirmation-text");
    var moreOptionsToggler = document.getElementById("more-options-toggler");
    var optMaxLength = document.getElementById("opt_max_length");
    var optEnableLetter = document.getElementById("opt_enable_letter");
    var optEnableNumbers = document.getElementById("opt_enable_numbers");
    var optEnableSpeChars = document.getElementById("opt_enable_esp_chars");
    var aboutPageToggler = document.getElementById("about-toggler");
    var backToMain = document.getElementById("back-to-main");
    // var confirmationText 	= document.getElementsByClassName("confirmation");

    /**
     * Function to generate the password
     * - credits to hajikelist in stackoverflow for the amazing password generator (modified a little bit!)
     *
     * @return    string
     * @author    Ricardo Carvalho
     */
    function generatePass(len, strs, numbers, spechars) {
      var length = len ? len : 8;
      var strs = strs ? strs : false;
      var numbers = numbers ? numbers : false;
      var spechars = spechars ? spechars : false;

      var string = "";
      if (strs) {
        string = "abcdefghijklmnopqrstuvwxyz";
      }

      var numeric = "";
      if (numbers) {
        numeric = "0123456789";
      }

      var punctuation = "";
      if (spechars) {
        punctuation = "!@#$%^&*()_+~`|}{[]:;?><,./-=";
      }

      var password = "";
      var character = "";
      while (password.length < length) {
        entity1 = Math.ceil(string.length * Math.random() * Math.random());
        entity2 = Math.ceil(numeric.length * Math.random() * Math.random());
        entity3 = Math.ceil(punctuation.length * Math.random() * Math.random());
        hold = string.charAt(entity1);
        hold = entity1 % 2 == 0 ? hold.toUpperCase() : hold;
        character += hold;
        character += numeric.charAt(entity2);
        character += punctuation.charAt(entity3);
        password = character.substring(0, length);
      }
      return password;
    }

    /**
     * Put some random password on plugin activation
     */
    if (optMaxLength && optMaxLength.value) {
      passwordInput.value = generatePass(optMaxLength.value, true, true, true);
    } else {
      passwordInput.value = generatePass(8, true, true, true);
    }

    /**
     * Add a listener to the generate button, to create a new password
     */
    generatePassword.addEventListener(
      "click",
      function () {
        // Get options values
        letters = optEnableLetter && optEnableLetter.checked ? true : false;
        numbers = optEnableNumbers && optEnableNumbers.checked ? true : false;
        espChars =
          optEnableSpeChars && optEnableSpeChars.checked ? true : false;

        var maxLength =
          optMaxLength && optMaxLength.value ? optMaxLength.value : 8;
        passwordInput.value = generatePass(
          maxLength,
          letters,
          numbers,
          espChars
        );
      },
      false
    );

    copyPasswordBtn.addEventListener(
      "click",
      function () {
        var passwordField = document.querySelector("#thePassword");
        passwordField.select();
        document.execCommand("copy");

        confirmationText.className = "confirmation";
        window.setTimeout(function () {
          confirmationText.className = "confirmation invisible";
        }, 2000);
      },
      false
    );

    moreOptionsToggler.addEventListener(
      "click",
      function () {
        var moreOptions = document.querySelector("#opt");
        moreOptions.classList.toggle("hidden");
      },
      false
    );

    aboutPageToggler.addEventListener(
      "click",
      function () {
        var uiActive = document.querySelector("#content");
        uiActive.classList.toggle("toggle-page");
      },
      false
    );

    backToMain.addEventListener(
      "click",
      function () {
        var uiActive = document.querySelector("#content");
        uiActive.classList.toggle("toggle-page");
      },
      false
    );
  },
  false
);
