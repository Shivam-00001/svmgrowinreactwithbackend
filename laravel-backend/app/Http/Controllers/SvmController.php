<?php
namespace App\Http\Controllers;

use App\Models\{Booking, Business, User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{DB, Hash, Validator};
use Illuminate\Support\Str;

class SvmController extends Controller
{
    private function fail(string $m, int $code = 400) { abort(response()->json(['error' => $m], $code)); }
    private function check(Request $r, array $rules): array
    {
        $v = Validator::make($r->all(), $rules);
        if ($v->fails()) $this->fail($v->errors()->first());
        return $v->validated();
    }
    private function only(Request $r, string $type) { if ($r->user()->type !== $type) $this->fail('Please log in with the right account.', 403); }
    private function find($id): User
    {
        $v = strtolower(trim((string) $id));
        return User::where('email', $v)->orWhere('mobile', $v)->first() ?? $this->fail('No account found.');
    }

    public function register(Request $r)
    {
        $d = $this->check($r, ['type' => 'required|in:customer,business', 'email' => 'required|email|unique:users', 'mobile' => 'required|digits:10|unique:users', 'password' => 'required|min:6']);
        User::create(['email' => strtolower($d['email'])] + $d);
        return (object) [];
    }
    public function login(Request $r)
    {
        $u = $this->find($r->id);
        if (!Hash::check((string) $r->password, $u->password)) $this->fail('Wrong email/mobile or password.');
        return ['token' => $u->createToken('web')->plainTextToken, 'user' => ['id' => $u->id, 'type' => $u->type, 'email' => $u->email, 'mobile' => $u->mobile]];
    }
    public function otp(Request $r)
    {
        $otp = (string) random_int(100000, 999999);
        $this->find($r->id)->update(['otp' => Hash::make($otp), 'otp_expires' => now()->addMinutes(5), 'otp_tries' => 0]);
        // TODO: send by SMS/email here
        return env('DEMO_OTP') ? ['otp' => $otp] : (object) [];
    }
    public function reset(Request $r)
    {
        $u = $this->find($r->id);
        if (!$u->otp || $u->otp_expires->isPast() || $u->otp_tries >= 5) $this->fail('OTP expired. Send a new one.');
        if (!Hash::check((string) $r->otp, $u->otp)) { $u->increment('otp_tries'); $this->fail('Wrong OTP.'); }
        $d = $this->check($r, ['password' => 'required|min:6']);
        $u->update($d + ['otp' => null]);
        $u->tokens()->delete();
        return (object) [];
    }

    public function businesses() { return Business::all(); }
    public function addBusiness(Request $r)
    {
        $this->only($r, 'business');
        $d = $this->check($r, ['name' => 'required|max:100', 'address' => 'required|max:200', 'photo' => 'required|starts_with:data:image/', 'facebook' => 'nullable|url', 'instagram' => 'nullable|url', 'youtube' => 'nullable|url']);
        return Business::create($d + ['owner' => $r->user()->id, 'packages' => [], 'openDates' => []]);
    }
    public function updateBusiness(Request $r, $id)
    {
        $this->only($r, 'business');
        $b = Business::where('owner', $r->user()->id)->findOrFail($id);
        if ($r->filled('date')) {
            $d = $this->check($r, ['date' => 'date_format:Y-m-d']);
            $b->openDates = array_values(array_unique([...$b->openDates, $d['date']]));
        } else {
            $d = $this->check($r, ['title' => 'required|max:100', 'price' => 'required|integer|min:0']);
            $b->packages = [...$b->packages, ['_id' => (string) Str::uuid()] + $d];
        }
        $b->save();
        return $b;
    }
    public function book(Request $r)
    {
        $this->only($r, 'customer');
        return DB::transaction(function () use ($r) {
            $b = Business::lockForUpdate()->findOrFail($r->business); // stops double booking
            $p = collect($b->packages)->firstWhere('_id', $r->packageId);
            if (!$p || !in_array($r->date, $b->openDates)) $this->fail('This date is not available.');
            $b->update(['openDates' => array_values(array_diff($b->openDates, [$r->date]))]);
            return Booking::create(['business_id' => $b->id, 'customer_id' => $r->user()->id, 'package' => $p['title'], 'price' => $p['price'], 'date' => $r->date]);
        });
    }
    public function bookings(Request $r)
    {
        $u = $r->user();
        $q = Booking::with('business', 'customer')->latest();
        if ($u->type === 'customer') $q->where('customer_id', $u->id);
        if ($u->type === 'business') $q->whereIn('business_id', Business::where('owner', $u->id)->pluck('id'));
        return $q->get();
    }
    public function users(Request $r) { $this->only($r, 'admin'); return User::all(); }
    public function destroy(Request $r, string $kind, $id)
    {
        $this->only($r, 'admin');
        $model = ['users' => User::class, 'businesses' => Business::class, 'bookings' => Booking::class][$kind] ?? $this->fail('Not found', 404);
        $model::findOrFail($id)->delete();
        return (object) [];
    }
}
