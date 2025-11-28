import React, { useState } from "react";
import AuthLayout from "../../components/layouts/AuthLayout";
import Input from "../../components/inputs/Input";
import { validatedEmail } from "../../utils/helper";
import ProfilePhotoSelector from "../../components/inputs/profilePhotoSelector";
import { Link } from "react-router-dom";

const Signup = () => {
  const [profilePic, setProfilePic] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminInviteToken, setAdminInviteToken] = useState("");
  const [error, setError] = useState(null);

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!fullName) {
      setEmail("please enter fullName");
      return;
    }
    if (!validatedEmail(email)) {
      setError("please enter valid email address");
      return;
    }
    if (!password) {
      setEmail("please enter the password");
      return;
    }
    setError("");
  };
  return (
    <AuthLayout>
      <div className="lg:w-[70%] h-3/4 md:h-full flex flex-col justify-center">
        <h3 className="text-xl font-semibold text-black">Create an account</h3>
        <p className="text-sm text-slate-700 mt-[5px] mb-6">
          Join us today by entering your details below
        </p>
        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <ProfilePhotoSelector image={profilePic} setImage={setProfilePic} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type={"text"}
              value={fullName}
              label={"Full Name"}
              placeholder={"John Doe.."}
              onChange={({ target }) => setFullName(target.value)}
            />
            <Input
              value={email}
              onChange={({ target }) => setEmail(target.value)}
              label={"Email Address"}
              placeholder={"example@gmail.com"}
              type="text"
            />
            <Input
              value={password}
              onChange={({ target }) => setPassword(target.value)}
              label={"Password"}
              placeholder={"min 8 character"}
              type="password"
            />
            <Input
              value={adminInviteToken}
              onChange={({ target }) => setAdminInviteToken(target.value)}
              label={"Admin Invite Token"}
              placeholder={"6 digits"}
              type="text"
            />
          </div>
          {error && <p className="text-red-500 text-sm pb-2.5">{error}</p>}
          <button type="submit" className="btn-primary">
            SIGN UP
          </button>
          <p className="text-[13px] text-slate-800 mt-3">
            Don't have an account? {""}
            <Link to="/login" className="font-medium text-primary underline">
              login
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default Signup;
